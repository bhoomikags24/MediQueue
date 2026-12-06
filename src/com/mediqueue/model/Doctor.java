package com.mediqueue.model;

/**
 * Abstract Doctor class extending Person.
 * Subclassed by GeneralDoctor and SpecialistDoctor to demonstrate Polymorphism.
 */
public abstract class Doctor extends Person {
    private String specialization;
    private String department;
    private int experienceYears;
    private double consultationFee;
    private String availability;
    private String roomNumber;
    private String avatarPath;

    protected Doctor(
            String id,
            String fullName,
            String phone,
            String email,
            String specialization,
            String department,
            int experienceYears,
            double consultationFee,
            String availability,
            String roomNumber,
            String avatarPath) {
        super(id, fullName, phone, email);
        this.specialization = specialization;
        this.department = department;
        this.experienceYears = experienceYears;
        this.consultationFee = consultationFee;
        this.availability = availability;
        this.roomNumber = roomNumber;
        this.avatarPath = avatarPath;
    }

    public abstract String getCategory();

    public abstract int getDefaultSlotMinutes();

    @Override
    public String getRole() {
        return getCategory();
    }

    public String getSpecialization() { return specialization; }
    public void setSpecialization(String specialization) { this.specialization = specialization; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public int getExperienceYears() { return experienceYears; }
    public void setExperienceYears(int experienceYears) { this.experienceYears = experienceYears; }

    public double getConsultationFee() { return consultationFee; }
    public void setConsultationFee(double consultationFee) { this.consultationFee = consultationFee; }

    public String getAvailability() { return availability; }
    public void setAvailability(String availability) { this.availability = availability; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getAvatarPath() { return avatarPath; }
    public void setAvatarPath(String avatarPath) { this.avatarPath = avatarPath; }
}
