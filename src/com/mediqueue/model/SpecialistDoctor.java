package com.mediqueue.model;

/**
 * Super-specialist physician with extended consultation slots.
 */
public class SpecialistDoctor extends Doctor {
    public SpecialistDoctor(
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
        super(id, fullName, phone, email, specialization, department, experienceYears,
                consultationFee, availability, roomNumber, avatarPath);
    }

    @Override
    public String getCategory() {
        return "SpecialistDoctor";
    }

    @Override
    public int getDefaultSlotMinutes() {
        return 25;
    }
}
