package com.mediqueue.model;

/**
 * QueueToken implementing Comparable for Java PriorityQueue-based triage ordering.
 */
public class QueueToken implements Comparable<QueueToken> {
    private String tokenNumber;
    private String appointmentId;
    private String patientId;
    private String patientName;
    private String doctorName;
    private String department;
    private String roomNumber;
    private String priority;
    private String appointmentTime;
    private String status;
    private String triageNote;
    private int sequenceOrder;

    public QueueToken(
            String tokenNumber,
            String appointmentId,
            String patientId,
            String patientName,
            String doctorName,
            String department,
            String roomNumber,
            String priority,
            String appointmentTime,
            String status,
            String triageNote,
            int sequenceOrder) {
        this.tokenNumber = tokenNumber;
        this.appointmentId = appointmentId;
        this.patientId = patientId;
        this.patientName = patientName;
        this.doctorName = doctorName;
        this.department = department;
        this.roomNumber = roomNumber;
        this.priority = priority;
        this.appointmentTime = appointmentTime;
        this.status = status;
        this.triageNote = triageNote;
        this.sequenceOrder = sequenceOrder;
    }

    private int statusRank() {
        return switch (status) {
            case "Emergency" -> 0;
            case "Consulting" -> 1;
            case "Waiting" -> 2;
            default -> 3;
        };
    }

    private int priorityRank() {
        return switch (priority) {
            case "Emergency", "Critical Triage" -> 0;
            case "Urgent" -> 1;
            case "Senior Citizen" -> 2;
            default -> 3;
        };
    }

    @Override
    public int compareTo(QueueToken other) {
        int statusCmp = Integer.compare(this.statusRank(), other.statusRank());
        if (statusCmp != 0) {
            return statusCmp;
        }
        int prioCmp = Integer.compare(this.priorityRank(), other.priorityRank());
        if (prioCmp != 0) {
            return prioCmp;
        }
        return Integer.compare(this.sequenceOrder, other.sequenceOrder);
    }

    public String getTokenNumber() { return tokenNumber; }
    public void setTokenNumber(String tokenNumber) { this.tokenNumber = tokenNumber; }

    public String getAppointmentId() { return appointmentId; }
    public void setAppointmentId(String appointmentId) { this.appointmentId = appointmentId; }

    public String getPatientId() { return patientId; }
    public void setPatientId(String patientId) { this.patientId = patientId; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getAppointmentTime() { return appointmentTime; }
    public void setAppointmentTime(String appointmentTime) { this.appointmentTime = appointmentTime; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getTriageNote() { return triageNote; }
    public void setTriageNote(String triageNote) { this.triageNote = triageNote; }

    public int getSequenceOrder() { return sequenceOrder; }
    public void setSequenceOrder(int sequenceOrder) { this.sequenceOrder = sequenceOrder; }
}
