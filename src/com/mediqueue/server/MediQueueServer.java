package com.mediqueue.server;

import com.mediqueue.service.ClinicStore;
import com.mediqueue.util.JsonUtil;
import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.Executors;

/**
 * Embedded Java HTTP & REST API server for MediQueue.
 * Serves the static frontend pages and JSON endpoints on http://localhost:8080.
 */
public class MediQueueServer {

    private static final int DEFAULT_PORT = 8080;

    public static void main(String[] args) throws IOException {
        Path webRoot = Paths.get("").toAbsolutePath().normalize();
        if (!Files.exists(webRoot.resolve("index.html"))) {
            throw new IllegalStateException("Run server from the MediQueue root directory containing index.html. Current: " + webRoot);
        }

        int port = DEFAULT_PORT;
        String envPort = System.getenv("PORT");
        if (envPort != null && !envPort.isBlank()) {
            port = Integer.parseInt(envPort.trim());
        }

        String envDataDir = System.getenv("DATA_DIR");
        Path dataDir = (envDataDir != null && !envDataDir.isBlank())
                ? Paths.get(envDataDir.trim()).toAbsolutePath().normalize()
                : webRoot.resolve("data");
        ClinicStore store = new ClinicStore(dataDir.resolve("mediqueue-data.json"));
        HttpServer server = HttpServer.create(new InetSocketAddress("0.0.0.0", port), 0);

        server.createContext("/api/health", exchange -> {
            if (handlePreflight(exchange)) return;
            sendJson(exchange, 200, Map.of("status", "ok", "service", "MediQueue Java OOP Server"));
        });

        server.createContext("/api/dashboard", new ApiHandler(exchange -> {
            requireMethod(exchange, "GET");
            sendJson(exchange, 200, store.getDashboardSummary());
        }));

        server.createContext("/api/patients", new ApiHandler(exchange -> {
            String method = exchange.getRequestMethod();
            if ("GET".equalsIgnoreCase(method)) {
                sendJson(exchange, 200, store.getPatientsPayload());
            } else if ("POST".equalsIgnoreCase(method)) {
                Map<String, Object> body = readJsonBody(exchange);
                sendJson(exchange, 201, store.addPatient(body));
            } else {
                sendJson(exchange, 405, Map.of("error", "Method not allowed"));
            }
        }));

        server.createContext("/api/doctors/status", new ApiHandler(exchange -> {
            if (!"PATCH".equalsIgnoreCase(exchange.getRequestMethod()) && !"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJson(exchange, 405, Map.of("error", "Method not allowed"));
                return;
            }
            Map<String, Object> body = readJsonBody(exchange);
            sendJson(exchange, 200, store.updateDoctorStatus(body));
        }));

        server.createContext("/api/doctors", new ApiHandler(exchange -> {
            String method = exchange.getRequestMethod();
            if ("GET".equalsIgnoreCase(method)) {
                sendJson(exchange, 200, store.getDoctorsPayload());
            } else if ("POST".equalsIgnoreCase(method)) {
                Map<String, Object> body = readJsonBody(exchange);
                sendJson(exchange, 201, store.addDoctor(body));
            } else {
                sendJson(exchange, 405, Map.of("error", "Method not allowed"));
            }
        }));

        server.createContext("/api/appointments/status", new ApiHandler(exchange -> {
            if (!"PATCH".equalsIgnoreCase(exchange.getRequestMethod()) && !"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJson(exchange, 405, Map.of("error", "Method not allowed"));
                return;
            }
            Map<String, Object> body = readJsonBody(exchange);
            sendJson(exchange, 200, store.updateAppointmentStatus(body));
        }));

        server.createContext("/api/appointments", new ApiHandler(exchange -> {
            String method = exchange.getRequestMethod();
            if ("GET".equalsIgnoreCase(method)) {
                sendJson(exchange, 200, store.getAppointmentsPayload());
            } else if ("POST".equalsIgnoreCase(method)) {
                Map<String, Object> body = readJsonBody(exchange);
                sendJson(exchange, 201, store.bookAppointment(body));
            } else {
                sendJson(exchange, 405, Map.of("error", "Method not allowed"));
            }
        }));

        server.createContext("/api/queue/call-next", new ApiHandler(exchange -> {
            requireMethod(exchange, "POST");
            sendJson(exchange, 200, store.callNextToken());
        }));

        server.createContext("/api/queue/status", new ApiHandler(exchange -> {
            if (!"PATCH".equalsIgnoreCase(exchange.getRequestMethod()) && !"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJson(exchange, 405, Map.of("error", "Method not allowed"));
                return;
            }
            Map<String, Object> body = readJsonBody(exchange);
            sendJson(exchange, 200, store.updateQueueStatus(body));
        }));

        server.createContext("/api/queue", new ApiHandler(exchange -> {
            requireMethod(exchange, "GET");
            sendJson(exchange, 200, store.getQueuePayload());
        }));

        server.createContext("/api/history", new ApiHandler(exchange -> {
            requireMethod(exchange, "GET");
            Map<String, String> params = parseQuery(exchange.getRequestURI().getRawQuery());
            sendJson(exchange, 200, store.getHistoryPayload(
                    params.get("query"),
                    params.get("department"),
                    params.get("status"),
                    params.get("date")
            ));
        }));

        server.createContext("/", new StaticFileHandler(webRoot));
        server.setExecutor(Executors.newFixedThreadPool(8));
        server.start();

        System.out.println("====================================================");
        System.out.println(" MediQueue Full-Stack Java Server Running!");
        System.out.println(" Open in browser: http://localhost:" + port);
        System.out.println("====================================================");
    }

    @FunctionalInterface
    private interface CheckedHandler {
        void handle(HttpExchange exchange) throws IOException;
    }

    private record ApiHandler(CheckedHandler delegate) implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handlePreflight(exchange)) return;
            try {
                delegate.handle(exchange);
            } catch (IllegalArgumentException e) {
                sendJson(exchange, 400, Map.of("error", e.getMessage()));
            } catch (Exception e) {
                sendJson(exchange, 500, Map.of("error", "Server error: " + e.getMessage()));
            }
        }
    }

    private record StaticFileHandler(Path webRoot) implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            String path = exchange.getRequestURI().getPath();
            if (path == null || path.equals("/")) {
                path = "/index.html";
            }
            if (path.contains("..") || path.startsWith("/src/") || path.startsWith("/out/") || path.startsWith("/data/")
                    || path.startsWith("/.git/") || path.equals("/Dockerfile") || path.equals("/.dockerignore")
                    || path.equals("/start-mediqueue.bat")) {
                sendText(exchange, 403, "Forbidden");
                return;
            }
            Path resolved = webRoot.resolve(path.substring(1)).normalize();
            if (!resolved.startsWith(webRoot) || !Files.exists(resolved) || Files.isDirectory(resolved)) {
                sendText(exchange, 404, "Not Found");
                return;
            }

            byte[] bytes = Files.readAllBytes(resolved);
            Headers headers = exchange.getResponseHeaders();
            headers.set("Content-Type", contentType(resolved.getFileName().toString()));
            headers.set("Cache-Control", "no-cache");
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        }
    }

    private static boolean handlePreflight(HttpExchange exchange) throws IOException {
        Headers headers = exchange.getResponseHeaders();
        headers.set("Access-Control-Allow-Origin", "*");
        headers.set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
        headers.set("Access-Control-Allow-Headers", "Content-Type");
        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            return true;
        }
        return false;
    }

    private static void requireMethod(HttpExchange exchange, String expected) {
        if (!expected.equalsIgnoreCase(exchange.getRequestMethod())) {
            throw new IllegalArgumentException("Expected HTTP " + expected);
        }
    }

    private static Map<String, Object> readJsonBody(HttpExchange exchange) throws IOException {
        try (InputStream is = exchange.getRequestBody()) {
            String raw = new String(is.readAllBytes(), StandardCharsets.UTF_8);
            return JsonUtil.parseObject(raw);
        }
    }

    private static Map<String, String> parseQuery(String rawQuery) {
        Map<String, String> map = new HashMap<>();
        if (rawQuery == null || rawQuery.isBlank()) return map;
        for (String pair : rawQuery.split("&")) {
            int idx = pair.indexOf('=');
            if (idx > 0) {
                String k = URLDecoder.decode(pair.substring(0, idx), StandardCharsets.UTF_8);
                String v = URLDecoder.decode(pair.substring(idx + 1), StandardCharsets.UTF_8);
                map.put(k, v);
            }
        }
        return map;
    }

    private static void sendJson(HttpExchange exchange, int status, Object payload) throws IOException {
        byte[] bytes = JsonUtil.stringify(payload).getBytes(StandardCharsets.UTF_8);
        Headers headers = exchange.getResponseHeaders();
        headers.set("Content-Type", "application/json; charset=UTF-8");
        headers.set("Cache-Control", "no-store");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static void sendText(HttpExchange exchange, int status, String text) throws IOException {
        byte[] bytes = text.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "text/plain; charset=UTF-8");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static String contentType(String filename) {
        String lower = filename.toLowerCase();
        if (lower.endsWith(".html")) return "text/html; charset=UTF-8";
        if (lower.endsWith(".css")) return "text/css; charset=UTF-8";
        if (lower.endsWith(".js")) return "application/javascript; charset=UTF-8";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".json")) return "application/json; charset=UTF-8";
        return "application/octet-stream";
    }
}
