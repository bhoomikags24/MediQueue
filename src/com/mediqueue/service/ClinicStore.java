package com.mediqueue.service;

import com.mediqueue.model.Appointment;
import com.mediqueue.model.Doctor;
import com.mediqueue.model.GeneralDoctor;
import com.mediqueue.model.Patient;
import com.mediqueue.model.QueueToken;
import com.mediqueue.model.SpecialistDoctor;
import com.mediqueue.util.JsonUtil;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.PriorityQueue;

/**
 * Thread-safe clinic data manager with JSON file persistence and PriorityQueue-based triage.
 */
public class ClinicStore {
    private final Path dataFile;
    private final List<Patient> patients = new ArrayList<>();
    private final List<Doctor> doctors = new ArrayList<>();
    private final List<Appointment> appointments = new ArrayList<>();
    private final List<QueueToken> queueTokens = new ArrayList<>();

    private int patientCounter = 250;
    private int doctorCounter = 106;
    private int appointmentCounter = 388;
    private int standardTokenCounter = 16;
    private int emergencyTokenCounter = 2;
    private int sequenceCounter = 20;

    public ClinicStore(Path dataFile) {
        this.dataFile = dataFile;
        loadOrSeed();
    }

    private synchronized void loadOrSeed() {
        if (Files.exists(dataFile)) {
            try {
                String raw = Files.readString(dataFile, StandardCharsets.UTF_8);
                Map<String, Object> root = JsonUtil.parseObject(raw);
                loadFromMap(root);
                return;
            } catch (Exception ignored) {
                // Fall back to clean seed if file is corrupted
            }
        }
        seedInitialData();
        save();
    }

    private void seedInitialData() {
        patients.clear();
        doctors.clear();
        appointments.clear();
        queueTokens.clear();

        // Seed Doctors (both GeneralDoctor and SpecialistDoctor)
        doctors.add(new GeneralDoctor("DOC-101", "Dr. Ananya Rao", "+91 98450 10101", "ananya.rao@mediqueue.in",
                "General Physician (MBBS, MD)", "General Medicine", 8, 500, "Available", "Room 102", "images/doc-ananya.svg"));
        doctors.add(new SpecialistDoctor("DOC-102", "Dr. Vikram Shetty", "+91 98450 10102", "vikram.shetty@mediqueue.in",
                "Senior Cardiologist (MD, DM)", "Cardiology", 12, 900, "Available", "Room 204", "images/doc-vikram.svg"));
        doctors.add(new SpecialistDoctor("DOC-103", "Dr. Priya Nair", "+91 98450 10103", "priya.nair@mediqueue.in",
                "Orthopedic Surgeon (MBBS, MS)", "Orthopedics", 10, 850, "Available", "Room 208", "images/doc-priya.jpg"));
        doctors.add(new SpecialistDoctor("DOC-104", "Dr. Rakesh Bhat", "+91 98450 10104", "rakesh.bhat@mediqueue.in",
                "Dermatologist (MBBS, MD)", "Dermatology", 7, 700, "Available", "Room 109", "images/doc-rakesh.jpg"));
        doctors.add(new GeneralDoctor("DOC-105", "Dr. Meera Krishnan", "+91 98450 10105", "meera.krishnan@mediqueue.in",
                "Pediatrician & General Care", "Pediatrics", 11, 600, "In Consultation", "Room 105", "images/doc-meera.jpg"));
        doctors.add(new SpecialistDoctor("DOC-106", "Dr. Aravind Kulkarni", "+91 98450 10106", "aravind.k@mediqueue.in",
                "Senior Neurologist (MD, DM)", "Neurology", 16, 1100, "Afternoon Shift", "Room 302", "images/doc-aravind.svg"));

        // Seed Patients
        patients.add(new Patient("PT-2026-0244", "Rohan Kumar", "1992-04-12", 34, "Male", "+91 98451 22014",
                "rohan.kumar@mail.in", "Indiranagar, Bengaluru", "O+", "Meera Kumar (+91 98451 22015)", "Outpatient", "Seasonal fever & sinusitis"));
        patients.add(new Patient("PT-2026-0245", "Sneha Patel", "1978-08-22", 48, "Female", "+91 99002 34819",
                "sneha.patel@mail.in", "Jayanagar, Bengaluru", "B+", "Rajesh Patel (+91 99002 34820)", "Follow-Up", "Mild hypertension (controlled)"));
        patients.add(new Patient("PT-2026-0246", "Arjun Menon", "1997-01-19", 29, "Male", "+91 97410 88231",
                "arjun.menon@mail.in", "Koramangala, Bengaluru", "A+", "Lakshmi Menon (+91 97410 88230)", "Outpatient", "Sports knee ligament strain"));
        patients.add(new Patient("PT-2026-0247", "Kavya R", "2002-06-05", 24, "Female", "+91 96114 75902",
                "kavya.r@mail.in", "Malleshwaram, Bengaluru", "AB+", "Ramesh R (+91 96114 75900)", "Outpatient", "Allergic dermatitis (penicillin allergy)"));
        patients.add(new Patient("PT-2026-0248", "Suresh Verma", "1965-11-30", 61, "Male", "+91 98860 55412",
                "suresh.verma@mail.in", "Whitefield, Bengaluru", "O-", "Anita Verma (+91 98860 55413)", "Emergency", "Type-2 Diabetes, Cardiac monitoring"));
        patients.add(new Patient("PT-2026-0249", "Manish Gowda", "2017-03-14", 9, "Male", "+91 94480 61209",
                "gowda.family@mail.in", "HSR Layout, Bengaluru", "B-", "Prakash Gowda (+91 94480 61209)", "Outpatient", "Pediatric immunization & checkup"));
        patients.add(new Patient("PT-2026-0250", "Diya Deshmukh", "1984-09-08", 42, "Female", "+91 99801 44718",
                "diya.d@mail.in", "Sadashivanagar, Bengaluru", "A-", "Nikhil Deshmukh (+91 99801 44719)", "Inpatient", "Post-operative orthopedic recovery"));

        // Seed Today's + Historical Appointments
        appointments.add(new Appointment("APT-2026-0383", "PT-2026-0244", "Rohan Kumar", "DOC-101", "Dr. Ananya Rao",
                "General Medicine", "2026-12-06", "09:30 AM", "Normal", "In-Person Consultation", "Viral fever and throat irritation", 500, "Consulting"));
        appointments.add(new Appointment("APT-2026-0384", "PT-2026-0245", "Sneha Patel", "DOC-102", "Dr. Vikram Shetty",
                "Cardiology", "2026-12-06", "10:00 AM", "Urgent", "Follow-Up Visit", "Routine ECG and blood pressure review", 900, "Waiting"));
        appointments.add(new Appointment("APT-2026-0385", "PT-2026-0248", "Suresh Verma", "DOC-102", "Dr. Vikram Shetty",
                "Cardiology", "2026-12-06", "10:15 AM", "Emergency", "Walk-In Emergency", "Acute chest discomfort triage", 900, "Emergency"));
        appointments.add(new Appointment("APT-2026-0386", "PT-2026-0246", "Arjun Menon", "DOC-103", "Dr. Priya Nair",
                "Orthopedics", "2026-12-06", "10:30 AM", "Normal", "In-Person Consultation", "Right knee ligament sprain evaluation", 850, "Scheduled"));
        appointments.add(new Appointment("APT-2026-0387", "PT-2026-0247", "Kavya R", "DOC-104", "Dr. Rakesh Bhat",
                "Dermatology", "2026-12-06", "11:00 AM", "Normal", "Diagnostic Lab Review", "Skin allergy patch test follow-up", 700, "Consulting"));
        appointments.add(new Appointment("APT-2026-0388", "PT-2026-0249", "Manish Gowda", "DOC-105", "Dr. Meera Krishnan",
                "Pediatrics", "2026-12-06", "11:30 AM", "Normal", "In-Person Consultation", "Annual pediatric checkup", 600, "Waiting"));
        appointments.add(new Appointment("APT-2026-0381", "PT-2026-0250", "Diya Deshmukh", "DOC-103", "Dr. Priya Nair",
                "Orthopedics", "2026-12-06", "09:15 AM", "Normal", "Follow-Up Visit", "Post-op mobility assessment", 850, "Completed"));
        appointments.add(new Appointment("APT-2026-0380", "PT-2026-0240", "Neha Prakash", "DOC-101", "Dr. Ananya Rao",
                "General Medicine", "2026-12-06", "09:00 AM", "Senior Citizen", "In-Person Consultation", "Annual general wellness screen", 500, "Completed"));
        appointments.add(new Appointment("APT-2026-0376", "PT-2026-0238", "Varun Narayanan", "DOC-102", "Dr. Vikram Shetty",
                "Cardiology", "2026-12-05", "04:30 PM", "Normal", "In-Person Consultation", "Lipid profile & cardiac consult", 900, "Completed"));
        appointments.add(new Appointment("APT-2026-0374", "PT-2026-0236", "Aishwarya Sen", "DOC-104", "Dr. Rakesh Bhat",
                "Dermatology", "2026-12-05", "03:00 PM", "Normal", "In-Person Consultation", "Dermatology consultation", 700, "Cancelled"));
        appointments.add(new Appointment("APT-2026-0369", "PT-2026-0231", "Rajeshwari Iyer", "DOC-106", "Dr. Aravind Kulkarni",
                "Neurology", "2026-12-04", "05:00 PM", "Normal", "In-Person Consultation", "Migraine assessment", 1100, "Completed"));
        appointments.add(new Appointment("APT-2026-0365", "PT-2026-0229", "Kiran Hegde", "DOC-101", "Dr. Ananya Rao",
                "General Medicine", "2026-12-04", "10:45 AM", "Normal", "In-Person Consultation", "General checkup", 500, "Cancelled"));

        // Seed Queue Tokens
        queueTokens.add(new QueueToken("E-001", "APT-2026-0385", "PT-2026-0248", "Suresh Verma", "Dr. Vikram Shetty",
                "Cardiology", "Cardiology Bay 1", "Emergency", "10:15 AM", "Emergency", "Acute chest discomfort", 1));
        queueTokens.add(new QueueToken("E-002", "APT-2026-0382", "PT-2026-0243", "Deepak Nair", "Dr. Priya Nair",
                "Orthopedics", "Trauma Room 1", "Emergency", "10:20 AM", "Emergency", "Acute ankle fracture triage", 2));
        queueTokens.add(new QueueToken("A-012", "APT-2026-0383", "PT-2026-0244", "Rohan Kumar", "Dr. Ananya Rao",
                "General Medicine", "Room 102", "Normal", "09:30 AM", "Consulting", "Primary OPD consultation", 3));
        queueTokens.add(new QueueToken("A-015", "APT-2026-0387", "PT-2026-0247", "Kavya R", "Dr. Rakesh Bhat",
                "Dermatology", "Room 109", "Normal", "11:00 AM", "Consulting", "Lab review", 4));
        queueTokens.add(new QueueToken("A-013", "APT-2026-0384", "PT-2026-0245", "Sneha Patel", "Dr. Vikram Shetty",
                "Cardiology", "Room 204", "Urgent", "10:00 AM", "Waiting", "Cardiology follow-up", 5));
        queueTokens.add(new QueueToken("A-014", "APT-2026-0386", "PT-2026-0246", "Arjun Menon", "Dr. Priya Nair",
                "Orthopedics", "Room 208", "Normal", "10:30 AM", "Waiting", "Orthopedic consultation", 6));
        queueTokens.add(new QueueToken("A-016", "APT-2026-0388", "PT-2026-0249", "Manish Gowda", "Dr. Meera Krishnan",
                "Pediatrics", "Room 105", "Normal", "11:30 AM", "Waiting", "Pediatric checkup", 7));
        queueTokens.add(new QueueToken("A-011", "APT-2026-0381", "PT-2026-0250", "Diya Deshmukh", "Dr. Priya Nair",
                "Orthopedics", "Room 208", "Normal", "09:15 AM", "Completed", "Completed post-op review", 8));
        queueTokens.add(new QueueToken("A-010", "APT-2026-0380", "PT-2026-0240", "Neha Prakash", "Dr. Ananya Rao",
                "General Medicine", "Room 102", "Senior Citizen", "09:00 AM", "Completed", "Completed wellness check", 9));
    }

    @SuppressWarnings("unchecked")
    private void loadFromMap(Map<String, Object> root) {
        patients.clear();
        doctors.clear();
        appointments.clear();
        queueTokens.clear();

        patientCounter = asInt(root.get("patientCounter"), 250);
        doctorCounter = asInt(root.get("doctorCounter"), 106);
        appointmentCounter = asInt(root.get("appointmentCounter"), 388);
        standardTokenCounter = asInt(root.get("standardTokenCounter"), 16);
        emergencyTokenCounter = asInt(root.get("emergencyTokenCounter"), 2);
        sequenceCounter = asInt(root.get("sequenceCounter"), 20);

        for (Object obj : asList(root.get("patients"))) {
            Map<String, Object> m = (Map<String, Object>) obj;
            patients.add(new Patient(
                    asString(m.get("id")), asString(m.get("fullName")), asString(m.get("dateOfBirth")),
                    asInt(m.get("age"), 0), asString(m.get("gender")), asString(m.get("phone")),
                    asString(m.get("email")), asString(m.get("address")), asString(m.get("bloodGroup")),
                    asString(m.get("emergencyContact")), asString(m.get("patientType")), asString(m.get("medicalHistory"))
            ));
        }

        for (Object obj : asList(root.get("doctors"))) {
            Map<String, Object> m = (Map<String, Object>) obj;
            String category = asString(m.get("category"));
            Doctor d = "GeneralDoctor".equals(category)
                    ? new GeneralDoctor(asString(m.get("id")), asString(m.get("fullName")), asString(m.get("phone")),
                    asString(m.get("email")), asString(m.get("specialization")), asString(m.get("department")),
                    asInt(m.get("experienceYears"), 1), asDouble(m.get("consultationFee"), 500),
                    asString(m.get("availability")), asString(m.get("roomNumber")), asString(m.get("avatarPath")))
                    : new SpecialistDoctor(asString(m.get("id")), asString(m.get("fullName")), asString(m.get("phone")),
                    asString(m.get("email")), asString(m.get("specialization")), asString(m.get("department")),
                    asInt(m.get("experienceYears"), 1), asDouble(m.get("consultationFee"), 800),
                    asString(m.get("availability")), asString(m.get("roomNumber")), asString(m.get("avatarPath")));
            doctors.add(d);
        }

        for (Object obj : asList(root.get("appointments"))) {
            Map<String, Object> m = (Map<String, Object>) obj;
            appointments.add(new Appointment(
                    asString(m.get("appointmentId")), asString(m.get("patientId")), asString(m.get("patientName")),
                    asString(m.get("doctorId")), asString(m.get("doctorName")), asString(m.get("department")),
                    asString(m.get("appointmentDate")), asString(m.get("appointmentTime")), asString(m.get("priority")),
                    asString(m.get("appointmentType")), asString(m.get("reason")),
                    asDouble(m.get("consultationFee"), 500), asString(m.get("status"))
            ));
        }

        for (Object obj : asList(root.get("queueTokens"))) {
            Map<String, Object> m = (Map<String, Object>) obj;
            queueTokens.add(new QueueToken(
                    asString(m.get("tokenNumber")), asString(m.get("appointmentId")), asString(m.get("patientId")),
                    asString(m.get("patientName")), asString(m.get("doctorName")), asString(m.get("department")),
                    asString(m.get("roomNumber")), asString(m.get("priority")), asString(m.get("appointmentTime")),
                    asString(m.get("status")), asString(m.get("triageNote")), asInt(m.get("sequenceOrder"), 1)
            ));
        }
    }

    private synchronized void save() {
        try {
            if (dataFile.getParent() != null) {
                Files.createDirectories(dataFile.getParent());
            }
            Map<String, Object> root = new LinkedHashMap<>();
            root.put("patientCounter", patientCounter);
            root.put("doctorCounter", doctorCounter);
            root.put("appointmentCounter", appointmentCounter);
            root.put("standardTokenCounter", standardTokenCounter);
            root.put("emergencyTokenCounter", emergencyTokenCounter);
            root.put("sequenceCounter", sequenceCounter);
            root.put("patients", patientsToMaps());
            root.put("doctors", doctorsToMaps());
            root.put("appointments", appointmentsToMaps());
            root.put("queueTokens", tokensToMaps(queueTokens));
            Files.writeString(dataFile, JsonUtil.stringify(root), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new RuntimeException("Failed to persist clinic store", e);
        }
    }

    public synchronized Map<String, Object> getDashboardSummary() {
        int availableDoctors = 0;
        List<Map<String, Object>> availableDocList = new ArrayList<>();
        for (Doctor d : doctors) {
            if ("Available".equalsIgnoreCase(d.getAvailability())) {
                availableDoctors++;
                if (availableDocList.size() < 4) {
                    availableDocList.add(doctorToMap(d));
                }
            }
        }
        if (availableDocList.isEmpty() && !doctors.isEmpty()) {
            for (int i = 0; i < Math.min(4, doctors.size()); i++) {
                availableDocList.add(doctorToMap(doctors.get(i)));
            }
        }

        List<Map<String, Object>> todayAppointments = new ArrayList<>();
        for (Appointment a : appointments) {
            if ("2026-12-06".equals(a.getAppointmentDate()) || todayAppointments.size() < 6) {
                todayAppointments.add(appointmentToMap(a));
            }
        }

        int consulting = 0;
        int waiting = 0;
        int completed = 0;
        QueueToken activeToken = null;
        PriorityQueue<QueueToken> pq = new PriorityQueue<>(queueTokens);
        while (!pq.isEmpty()) {
            QueueToken t = pq.poll();
            switch (t.getStatus()) {
                case "Consulting" -> {
                    consulting++;
                    if (activeToken == null) activeToken = t;
                }
                case "Waiting", "Emergency" -> waiting++;
                case "Completed" -> completed++;
                default -> {}
            }
        }
        int totalQueue = consulting + waiting + completed;

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalPatients", 243 + patients.size());
        stats.put("availableDoctors", availableDoctors);
        stats.put("todayAppointments", 27 + todayAppointments.size());
        stats.put("waitingPatients", waiting);

        Map<String, Object> queueBreakdown = new LinkedHashMap<>();
        queueBreakdown.put("total", totalQueue);
        queueBreakdown.put("consulting", consulting);
        queueBreakdown.put("waiting", waiting);
        queueBreakdown.put("completed", completed);
        queueBreakdown.put("activeToken", activeToken != null ? tokenToMap(activeToken) : null);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("stats", stats);
        out.put("queueOverview", queueBreakdown);
        out.put("todayAppointments", todayAppointments.subList(0, Math.min(6, todayAppointments.size())));
        out.put("availableDoctors", availableDocList);
        return out;
    }

    public synchronized Map<String, Object> getPatientsPayload() {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("nextId", String.format("PT-2026-%04d", patientCounter + 1));
        out.put("totalCount", 243 + patients.size());
        out.put("patients", patientsToMaps());
        return out;
    }

    public synchronized Map<String, Object> addPatient(Map<String, Object> body) {
        String fullName = reqString(body, "fullName", "Full Name");
        patientCounter++;
        String id = optString(body.get("patientId"));
        if (id.isBlank()) {
            id = String.format("PT-2026-%04d", patientCounter);
        }
        Patient p = new Patient(
                id,
                fullName,
                optString(body.get("dob")),
                asInt(body.get("age"), 30),
                optOrDefault(body.get("gender"), "Other"),
                reqString(body, "phone", "Phone Number"),
                reqString(body, "email", "Email Address"),
                optOrDefault(body.get("address"), "Bengaluru"),
                optOrDefault(body.get("bloodGroup"), "O+"),
                optOrDefault(body.get("emergencyContact"), "Clinic Desk"),
                optOrDefault(body.get("patientType"), "Outpatient"),
                optString(body.get("medicalHistory"))
        );
        patients.add(0, p);
        save();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("message", "Patient " + p.getFullName() + " (" + p.getId() + ") registered successfully.");
        res.put("patient", patientToMap(p));
        res.put("nextId", String.format("PT-2026-%04d", patientCounter + 1));
        return res;
    }

    public synchronized Map<String, Object> getDoctorsPayload() {
        int generalCount = 0;
        int specialistCount = 0;
        int availableCount = 0;
        for (Doctor d : doctors) {
            if ("GeneralDoctor".equals(d.getCategory())) generalCount++;
            else specialistCount++;
            if ("Available".equalsIgnoreCase(d.getAvailability())) availableCount++;
        }

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalDoctors", doctors.size());
        stats.put("generalDoctors", generalCount);
        stats.put("specialistDoctors", specialistCount);
        stats.put("availableDoctors", availableCount);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("nextId", String.format("DOC-%03d", doctorCounter + 1));
        out.put("stats", stats);
        out.put("doctors", doctorsToMaps());
        return out;
    }

    public synchronized Map<String, Object> addDoctor(Map<String, Object> body) {
        String fullName = reqString(body, "doctorName", "Doctor Full Name");
        String category = optOrDefault(body.get("doctorCategory"), "GeneralDoctor");
        String spec = reqString(body, "specialization", "Specialization");
        String dept = reqString(body, "department", "Department");
        int exp = asInt(body.get("experience"), 5);
        double fee = asDouble(body.get("consultationFee"), 500);
        String availability = optOrDefault(body.get("availability"), "Available");
        String phone = optOrDefault(body.get("phone"), "+91 98450 00199");

        doctorCounter++;
        String id = optString(body.get("doctorId"));
        if (id.isBlank()) {
            id = String.format("DOC-%03d", doctorCounter);
        }
        String email = fullName.toLowerCase(Locale.ROOT).replaceAll("[^a-z]+", ".") + "@mediqueue.in";
        String avatar = "GeneralDoctor".equals(category) ? "images/doc-ananya.svg" : "images/doc-vikram.svg";
        String room = "Room " + (100 + doctorCounter);

        Doctor doc = "GeneralDoctor".equals(category)
                ? new GeneralDoctor(id, fullName, phone, email, spec, dept, exp, fee, availability, room, avatar)
                : new SpecialistDoctor(id, fullName, phone, email, spec, dept, exp, fee, availability, room, avatar);
        doctors.add(doc);
        save();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("message", doc.getFullName() + " (" + doc.getCategory() + ") added to clinic roster.");
        res.put("doctor", doctorToMap(doc));
        return res;
    }

    public synchronized Map<String, Object> updateDoctorStatus(Map<String, Object> body) {
        String id = reqString(body, "doctorId", "Doctor ID");
        String status = reqString(body, "availability", "Availability");
        for (Doctor d : doctors) {
            if (d.getId().equalsIgnoreCase(id)) {
                d.setAvailability(status);
                save();
                Map<String, Object> res = new LinkedHashMap<>();
                res.put("message", d.getFullName() + " status updated to " + status + ".");
                res.put("doctor", doctorToMap(d));
                return res;
            }
        }
        throw new IllegalArgumentException("Doctor not found: " + id);
    }

    public synchronized Map<String, Object> getAppointmentsPayload() {
        List<Map<String, Object>> upcoming = new ArrayList<>();
        for (Appointment a : appointments) {
            if (!"Completed".equalsIgnoreCase(a.getStatus()) && !"Cancelled".equalsIgnoreCase(a.getStatus())) {
                upcoming.add(appointmentToMap(a));
            }
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("nextId", String.format("APT-2026-%04d", appointmentCounter + 1));
        out.put("nextToken", String.format("A-%03d", standardTokenCounter + 1));
        out.put("appointments", upcoming);
        out.put("doctors", doctorsToMaps());
        return out;
    }

    public synchronized Map<String, Object> bookAppointment(Map<String, Object> body) {
        String patientId = reqString(body, "patientId", "Patient ID");
        String patientName = reqString(body, "patientName", "Patient Name");
        String doctorId = reqString(body, "doctor", "Doctor");
        String date = optOrDefault(body.get("appointmentDate"), "2026-12-06");
        String time = reqString(body, "appointmentTime", "Appointment Time");
        String priority = optOrDefault(body.get("priority"), "Normal");
        String type = optOrDefault(body.get("appointmentType"), "In-Person Consultation");
        String reason = reqString(body, "reason", "Reason for Visit");

        Doctor doc = doctors.stream()
                .filter(d -> d.getId().equalsIgnoreCase(doctorId) || d.getFullName().equalsIgnoreCase(doctorId))
                .findFirst()
                .orElse(doctors.get(0));

        String department = optOrDefault(body.get("department"), doc.getDepartment());
        appointmentCounter++;
        String aptId = optString(body.get("appointmentId"));
        if (aptId.isBlank()) {
            aptId = String.format("APT-2026-%04d", appointmentCounter);
        }

        boolean isEmergency = "Emergency".equalsIgnoreCase(priority);
        String aptStatus = isEmergency ? "Emergency" : "Waiting";

        Appointment apt = new Appointment(
                aptId, patientId, patientName, doc.getId(), doc.getFullName(),
                department, date, time, priority, type, reason, doc.getConsultationFee(), aptStatus
        );
        appointments.add(0, apt);

        // Issue live queue token automatically
        String tokenNum;
        if (isEmergency) {
            emergencyTokenCounter++;
            tokenNum = String.format("E-%03d", emergencyTokenCounter);
        } else {
            standardTokenCounter++;
            tokenNum = String.format("A-%03d", standardTokenCounter);
        }
        sequenceCounter++;
        QueueToken token = new QueueToken(
                tokenNum, aptId, patientId, patientName, doc.getFullName(),
                department, doc.getRoomNumber(), priority, time,
                isEmergency ? "Emergency" : "Waiting", reason, sequenceCounter
        );
        queueTokens.add(token);
        save();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("message", "Appointment " + aptId + " confirmed! Token " + tokenNum + " issued.");
        res.put("appointment", appointmentToMap(apt));
        res.put("token", tokenToMap(token));
        return res;
    }

    public synchronized Map<String, Object> updateAppointmentStatus(Map<String, Object> body) {
        String aptId = reqString(body, "appointmentId", "Appointment ID");
        String status = reqString(body, "status", "Status");

        for (Appointment a : appointments) {
            if (a.getAppointmentId().equalsIgnoreCase(aptId)) {
                a.setStatus(status);
                for (QueueToken t : queueTokens) {
                    if (t.getAppointmentId().equalsIgnoreCase(aptId)) {
                        t.setStatus("Cancelled".equalsIgnoreCase(status) ? "Completed" : status);
                    }
                }
                save();
                Map<String, Object> res = new LinkedHashMap<>();
                res.put("message", "Appointment " + aptId + " marked as " + status + ".");
                res.put("appointment", appointmentToMap(a));
                return res;
            }
        }
        throw new IllegalArgumentException("Appointment not found: " + aptId);
    }

    public synchronized Map<String, Object> getQueuePayload() {
        PriorityQueue<QueueToken> pq = new PriorityQueue<>(queueTokens);
        List<QueueToken> sorted = new ArrayList<>();
        while (!pq.isEmpty()) {
            sorted.add(pq.poll());
        }

        int total = sorted.size();
        int waiting = 0;
        int consulting = 0;
        int completed = 0;
        QueueToken current = null;
        QueueToken nextUp = null;
        List<Map<String, Object>> emergencyList = new ArrayList<>();

        for (QueueToken t : sorted) {
            switch (t.getStatus()) {
                case "Emergency" -> {
                    waiting++;
                    emergencyList.add(tokenToMap(t));
                }
                case "Consulting" -> {
                    consulting++;
                    if (current == null) current = t;
                }
                case "Waiting" -> {
                    waiting++;
                    if (nextUp == null) nextUp = t;
                }
                case "Completed" -> completed++;
                default -> {}
            }
        }

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("total", total);
        stats.put("waiting", waiting);
        stats.put("consulting", consulting);
        stats.put("completed", completed);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("stats", stats);
        out.put("currentConsultation", current != null ? tokenToMap(current) : null);
        out.put("nextToken", nextUp != null ? tokenToMap(nextUp) : null);
        out.put("emergencyQueue", emergencyList);
        out.put("queue", tokensToMaps(sorted));
        return out;
    }

    public synchronized Map<String, Object> callNextToken() {
        // Complete one active consulting token if any, then promote highest-priority Emergency/Waiting token
        for (QueueToken t : queueTokens) {
            if ("Consulting".equalsIgnoreCase(t.getStatus())) {
                t.setStatus("Completed");
                syncAppointmentStatus(t.getAppointmentId(), "Completed");
                break;
            }
        }

        PriorityQueue<QueueToken> candidates = new PriorityQueue<>();
        for (QueueToken t : queueTokens) {
            if ("Emergency".equalsIgnoreCase(t.getStatus()) || "Waiting".equalsIgnoreCase(t.getStatus())) {
                candidates.add(t);
            }
        }

        QueueToken next = candidates.poll();
        if (next == null) {
            save();
            Map<String, Object> res = new LinkedHashMap<>();
            res.put("message", "All waiting tokens have been completed.");
            return res;
        }

        next.setStatus("Consulting");
        syncAppointmentStatus(next.getAppointmentId(), "Consulting");
        save();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("message", "Now calling Token " + next.getTokenNumber() + " (" + next.getPatientName() + ").");
        res.put("token", tokenToMap(next));
        return res;
    }

    public synchronized Map<String, Object> updateQueueStatus(Map<String, Object> body) {
        String tokenNum = reqString(body, "tokenNumber", "Token Number");
        String status = reqString(body, "status", "Status");

        for (QueueToken t : queueTokens) {
            if (t.getTokenNumber().equalsIgnoreCase(tokenNum)) {
                t.setStatus(status);
                syncAppointmentStatus(t.getAppointmentId(), status);
                save();
                Map<String, Object> res = new LinkedHashMap<>();
                res.put("message", "Token " + tokenNum + " updated to " + status + ".");
                res.put("token", tokenToMap(t));
                return res;
            }
        }
        throw new IllegalArgumentException("Queue token not found: " + tokenNum);
    }

    public synchronized Map<String, Object> getHistoryPayload(String query, String department, String status, String date) {
        String q = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
        String dept = department == null ? "" : department.trim();
        String st = status == null ? "" : status.trim();
        String dt = date == null ? "" : date.trim();

        int total = appointments.size();
        int completedCount = 0;
        int cancelledCount = 0;
        int pendingCount = 0;

        List<Map<String, Object>> filtered = new ArrayList<>();
        for (Appointment a : appointments) {
            String mappedStatus = mapHistoryStatus(a.getStatus());
            switch (mappedStatus) {
                case "Completed" -> completedCount++;
                case "Cancelled" -> cancelledCount++;
                default -> pendingCount++;
            }

            if (!q.isEmpty()) {
                String hay = (a.getAppointmentId() + " " + a.getPatientName() + " " + a.getDoctorName() + " " + a.getDepartment()).toLowerCase(Locale.ROOT);
                if (!hay.contains(q)) continue;
            }
            if (!dept.isEmpty() && !a.getDepartment().equalsIgnoreCase(dept)) continue;
            if (!st.isEmpty() && !mappedStatus.equalsIgnoreCase(st)) continue;
            if (!dt.isEmpty() && !a.getAppointmentDate().equals(dt)) continue;

            Map<String, Object> row = appointmentToMap(a);
            row.put("historyStatus", mappedStatus);
            filtered.add(row);
        }

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalAppointments", 1236 + total);
        stats.put("completedAppointments", 1090 + completedCount);
        stats.put("cancelledAppointments", 60 + cancelledCount);
        stats.put("pendingAppointments", 86 + pendingCount);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("stats", stats);
        out.put("records", filtered);
        return out;
    }

    private String mapHistoryStatus(String rawStatus) {
        if ("Completed".equalsIgnoreCase(rawStatus)) return "Completed";
        if ("Cancelled".equalsIgnoreCase(rawStatus)) return "Cancelled";
        return "Pending";
    }

    private void syncAppointmentStatus(String appointmentId, String status) {
        for (Appointment a : appointments) {
            if (a.getAppointmentId().equalsIgnoreCase(appointmentId)) {
                a.setStatus(status);
                break;
            }
        }
    }

    // ---------- Mapping Helpers ----------
    private List<Map<String, Object>> patientsToMaps() {
        List<Map<String, Object>> list = new ArrayList<>();
        for (Patient p : patients) list.add(patientToMap(p));
        return list;
    }

    private Map<String, Object> patientToMap(Patient p) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("fullName", p.getFullName());
        m.put("dateOfBirth", p.getDateOfBirth());
        m.put("age", p.getAge());
        m.put("gender", p.getGender());
        m.put("phone", p.getPhone());
        m.put("email", p.getEmail());
        m.put("address", p.getAddress());
        m.put("bloodGroup", p.getBloodGroup());
        m.put("emergencyContact", p.getEmergencyContact());
        m.put("patientType", p.getPatientType());
        m.put("medicalHistory", p.getMedicalHistory());
        return m;
    }

    private List<Map<String, Object>> doctorsToMaps() {
        List<Map<String, Object>> list = new ArrayList<>();
        for (Doctor d : doctors) list.add(doctorToMap(d));
        return list;
    }

    private Map<String, Object> doctorToMap(Doctor d) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", d.getId());
        m.put("fullName", d.getFullName());
        m.put("phone", d.getPhone());
        m.put("email", d.getEmail());
        m.put("category", d.getCategory());
        m.put("specialization", d.getSpecialization());
        m.put("department", d.getDepartment());
        m.put("experienceYears", d.getExperienceYears());
        m.put("consultationFee", d.getConsultationFee());
        m.put("availability", d.getAvailability());
        m.put("roomNumber", d.getRoomNumber());
        m.put("slotMinutes", d.getDefaultSlotMinutes());
        m.put("avatarPath", d.getAvatarPath());
        return m;
    }

    private List<Map<String, Object>> appointmentsToMaps() {
        List<Map<String, Object>> list = new ArrayList<>();
        for (Appointment a : appointments) list.add(appointmentToMap(a));
        return list;
    }

    private Map<String, Object> appointmentToMap(Appointment a) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("appointmentId", a.getAppointmentId());
        m.put("patientId", a.getPatientId());
        m.put("patientName", a.getPatientName());
        m.put("doctorId", a.getDoctorId());
        m.put("doctorName", a.getDoctorName());
        m.put("department", a.getDepartment());
        m.put("appointmentDate", a.getAppointmentDate());
        m.put("appointmentTime", a.getAppointmentTime());
        m.put("priority", a.getPriority());
        m.put("appointmentType", a.getAppointmentType());
        m.put("reason", a.getReason());
        m.put("consultationFee", a.getConsultationFee());
        m.put("status", a.getStatus());
        return m;
    }

    private List<Map<String, Object>> tokensToMaps(List<QueueToken> list) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (QueueToken t : list) out.add(tokenToMap(t));
        return out;
    }

    private Map<String, Object> tokenToMap(QueueToken t) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("tokenNumber", t.getTokenNumber());
        m.put("appointmentId", t.getAppointmentId());
        m.put("patientId", t.getPatientId());
        m.put("patientName", t.getPatientName());
        m.put("doctorName", t.getDoctorName());
        m.put("department", t.getDepartment());
        m.put("roomNumber", t.getRoomNumber());
        m.put("priority", t.getPriority());
        m.put("appointmentTime", t.getAppointmentTime());
        m.put("status", t.getStatus());
        m.put("triageNote", t.getTriageNote());
        m.put("sequenceOrder", t.getSequenceOrder());
        return m;
    }

    private static String reqString(Map<String, Object> map, String key, String label) {
        String val = optString(map.get(key));
        if (val.isBlank()) {
            throw new IllegalArgumentException(label + " is required.");
        }
        return val;
    }

    private static String optString(Object obj) {
        return obj == null ? "" : String.valueOf(obj).trim();
    }

    private static String optOrDefault(Object obj, String fallback) {
        String s = optString(obj);
        return s.isBlank() ? fallback : s;
    }

    @SuppressWarnings("unchecked")
    private static List<Object> asList(Object obj) {
        return obj instanceof List<?> l ? (List<Object>) l : List.of();
    }

    private static String asString(Object obj) {
        return obj == null ? "" : String.valueOf(obj);
    }

    private static int asInt(Object obj, int fallback) {
        if (obj instanceof Number n) return n.intValue();
        try {
            return obj == null ? fallback : Integer.parseInt(String.valueOf(obj).trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private static double asDouble(Object obj, double fallback) {
        if (obj instanceof Number n) return n.doubleValue();
        try {
            return obj == null ? fallback : Double.parseDouble(String.valueOf(obj).trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }
}
