# Stage 1: Compile plain Java OOP backend
FROM eclipse-temurin:21-jdk-jammy AS build
WORKDIR /app

COPY src ./src
RUN mkdir -p out && \
    javac -encoding UTF-8 -d out \
      src/com/mediqueue/model/*.java \
      src/com/mediqueue/util/*.java \
      src/com/mediqueue/service/*.java \
      src/com/mediqueue/server/*.java

# Stage 2: Lightweight JRE runtime
FROM eclipse-temurin:21-jre-jammy
WORKDIR /app

COPY --from=build /app/out ./out
COPY *.html ./
COPY css ./css
COPY js ./js
COPY images ./images
COPY data ./data

# Render injects PORT dynamically at runtime; server binds to 0.0.0.0:$PORT
EXPOSE 8080

CMD ["java", "-cp", "out", "com.mediqueue.server.MediQueueServer"]
