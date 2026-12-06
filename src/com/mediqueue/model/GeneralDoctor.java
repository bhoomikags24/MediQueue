package com.mediqueue.model;

/**
 * General practitioner / primary care physician.
 */
public class GeneralDoctor extends Doctor {
    public GeneralDoctor(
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
        return "GeneralDoctor";
    }

    @Override
    public int getDefaultSlotMinutes() {
        return 15;
    }
}
