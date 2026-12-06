package com.mediqueue.model;

/**
 * Patient entity inheriting common identity attributes from Person.
 */
public class Patient extends Person {
    private String dateOfBirth;
    private int age;
    private String gender;
    private String address;
    private String bloodGroup;
    private String emergencyContact;
    private String patientType;
    private String medicalHistory;

    public Patient(
            String id,
            String fullName,
            String dateOfBirth,
            int age,
            String gender,
            String phone,
            String email,
            String address,
            String bloodGroup,
            String emergencyContact,
            String patientType,
            String medicalHistory) {
        super(id, fullName, phone, email);
        this.dateOfBirth = dateOfBirth;
        this.age = age;
        this.gender = gender;
        this.address = address;
        this.bloodGroup = bloodGroup;
        this.emergencyContact = emergencyContact;
        this.patientType = patientType;
        this.medicalHistory = medicalHistory;
    }

    @Override
    public String getRole() {
        return "Patient";
    }

    public String getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(String dateOfBirth) { this.dateOfBirth = dateOfBirth; }

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getBloodGroup() { return bloodGroup; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }

    public String getEmergencyContact() { return emergencyContact; }
    public void setEmergencyContact(String emergencyContact) { this.emergencyContact = emergencyContact; }

    public String getPatientType() { return patientType; }
    public void setPatientType(String patientType) { this.patientType = patientType; }

    public String getMedicalHistory() { return medicalHistory; }
    public void setMedicalHistory(String medicalHistory) { this.medicalHistory = medicalHistory; }
}
