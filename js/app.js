/**
 * MediQueue Frontend-Only Demo Client
 * Stores all patients, doctors, appointments, and queue tokens in browser localStorage.
 */
(function () {
  const STORAGE_KEY = "mediqueue_demo_store_v1";
  const AVATAR_COLORS = ["av-blue", "av-amber", "av-purple", "av-teal", "av-rose", "av-indigo"];
  let memoryFallback = null;

  function createSeedData() {
    return {
      patientCounter: 250,
      doctorCounter: 106,
      appointmentCounter: 388,
      standardTokenCounter: 16,
      emergencyTokenCounter: 2,
      sequenceCounter: 20,
      doctors: [
        {
          id: "DOC-101",
          fullName: "Dr. Ananya Rao",
          phone: "+91 98450 10101",
          email: "ananya.rao@mediqueue.in",
          category: "GeneralDoctor",
          specialization: "General Physician (MBBS, MD)",
          department: "General Medicine",
          experienceYears: 8,
          consultationFee: 500,
          availability: "Available",
          roomNumber: "Room 102",
          slotMinutes: 15,
          avatarPath: "images/doc-ananya.svg"
        },
        {
          id: "DOC-102",
          fullName: "Dr. Vikram Shetty",
          phone: "+91 98450 10102",
          email: "vikram.shetty@mediqueue.in",
          category: "SpecialistDoctor",
          specialization: "Senior Cardiologist (MD, DM)",
          department: "Cardiology",
          experienceYears: 12,
          consultationFee: 900,
          availability: "Available",
          roomNumber: "Room 204",
          slotMinutes: 25,
          avatarPath: "images/doc-vikram.svg"
        },
        {
          id: "DOC-103",
          fullName: "Dr. Priya Nair",
          phone: "+91 98450 10103",
          email: "priya.nair@mediqueue.in",
          category: "SpecialistDoctor",
          specialization: "Orthopedic Surgeon (MBBS, MS)",
          department: "Orthopedics",
          experienceYears: 10,
          consultationFee: 850,
          availability: "Available",
          roomNumber: "Room 208",
          slotMinutes: 25,
          avatarPath: "images/doc-priya.jpg"
        },
        {
          id: "DOC-104",
          fullName: "Dr. Rakesh Bhat",
          phone: "+91 98450 10104",
          email: "rakesh.bhat@mediqueue.in",
          category: "SpecialistDoctor",
          specialization: "Dermatologist (MBBS, MD)",
          department: "Dermatology",
          experienceYears: 7,
          consultationFee: 700,
          availability: "Available",
          roomNumber: "Room 109",
          slotMinutes: 25,
          avatarPath: "images/doc-rakesh.jpg"
        },
        {
          id: "DOC-105",
          fullName: "Dr. Meera Krishnan",
          phone: "+91 98450 10105",
          email: "meera.krishnan@mediqueue.in",
          category: "GeneralDoctor",
          specialization: "Pediatrician & General Care",
          department: "Pediatrics",
          experienceYears: 11,
          consultationFee: 600,
          availability: "In Consultation",
          roomNumber: "Room 105",
          slotMinutes: 15,
          avatarPath: "images/doc-meera.jpg"
        },
        {
          id: "DOC-106",
          fullName: "Dr. Aravind Kulkarni",
          phone: "+91 98450 10106",
          email: "aravind.k@mediqueue.in",
          category: "SpecialistDoctor",
          specialization: "Senior Neurologist (MD, DM)",
          department: "Neurology",
          experienceYears: 16,
          consultationFee: 1100,
          availability: "Afternoon Shift",
          roomNumber: "Room 302",
          slotMinutes: 25,
          avatarPath: "images/doc-aravind.svg"
        }
      ],
      patients: [
        {
          id: "PT-2026-0244",
          fullName: "Rohan Kumar",
          dateOfBirth: "1992-04-12",
          age: 34,
          gender: "Male",
          phone: "+91 98451 22014",
          email: "rohan.kumar@mail.in",
          address: "Indiranagar, Bengaluru",
          bloodGroup: "O+",
          emergencyContact: "Meera Kumar (+91 98451 22015)",
          patientType: "Outpatient",
          medicalHistory: "Seasonal fever & sinusitis"
        },
        {
          id: "PT-2026-0245",
          fullName: "Sneha Patel",
          dateOfBirth: "1978-08-22",
          age: 48,
          gender: "Female",
          phone: "+91 99002 34819",
          email: "sneha.patel@mail.in",
          address: "Jayanagar, Bengaluru",
          bloodGroup: "B+",
          emergencyContact: "Rajesh Patel (+91 99002 34820)",
          patientType: "Follow-Up",
          medicalHistory: "Mild hypertension (controlled)"
        },
        {
          id: "PT-2026-0246",
          fullName: "Arjun Menon",
          dateOfBirth: "1997-01-19",
          age: 29,
          gender: "Male",
          phone: "+91 97410 88231",
          email: "arjun.menon@mail.in",
          address: "Koramangala, Bengaluru",
          bloodGroup: "A+",
          emergencyContact: "Lakshmi Menon (+91 97410 88230)",
          patientType: "Outpatient",
          medicalHistory: "Sports knee ligament strain"
        },
        {
          id: "PT-2026-0247",
          fullName: "Kavya R",
          dateOfBirth: "2002-06-05",
          age: 24,
          gender: "Female",
          phone: "+91 96114 75902",
          email: "kavya.r@mail.in",
          address: "Malleshwaram, Bengaluru",
          bloodGroup: "AB+",
          emergencyContact: "Ramesh R (+91 96114 75900)",
          patientType: "Outpatient",
          medicalHistory: "Allergic dermatitis (penicillin allergy)"
        },
        {
          id: "PT-2026-0248",
          fullName: "Suresh Verma",
          dateOfBirth: "1965-11-30",
          age: 61,
          gender: "Male",
          phone: "+91 98860 55412",
          email: "suresh.verma@mail.in",
          address: "Whitefield, Bengaluru",
          bloodGroup: "O-",
          emergencyContact: "Anita Verma (+91 98860 55413)",
          patientType: "Emergency",
          medicalHistory: "Type-2 Diabetes, Cardiac monitoring"
        },
        {
          id: "PT-2026-0249",
          fullName: "Manish Gowda",
          dateOfBirth: "2017-03-14",
          age: 9,
          gender: "Male",
          phone: "+91 94480 61209",
          email: "gowda.family@mail.in",
          address: "HSR Layout, Bengaluru",
          bloodGroup: "B-",
          emergencyContact: "Prakash Gowda (+91 94480 61209)",
          patientType: "Outpatient",
          medicalHistory: "Pediatric immunization & checkup"
        },
        {
          id: "PT-2026-0250",
          fullName: "Diya Deshmukh",
          dateOfBirth: "1984-09-08",
          age: 42,
          gender: "Female",
          phone: "+91 99801 44718",
          email: "diya.d@mail.in",
          address: "Sadashivanagar, Bengaluru",
          bloodGroup: "A-",
          emergencyContact: "Nikhil Deshmukh (+91 99801 44719)",
          patientType: "Inpatient",
          medicalHistory: "Post-operative orthopedic recovery"
        }
      ],
      appointments: [
        {
          appointmentId: "APT-2026-0383",
          patientId: "PT-2026-0244",
          patientName: "Rohan Kumar",
          doctorId: "DOC-101",
          doctorName: "Dr. Ananya Rao",
          department: "General Medicine",
          appointmentDate: "2026-12-06",
          appointmentTime: "09:30 AM",
          priority: "Normal",
          appointmentType: "In-Person Consultation",
          reason: "Viral fever and throat irritation",
          consultationFee: 500,
          status: "Consulting"
        },
        {
          appointmentId: "APT-2026-0384",
          patientId: "PT-2026-0245",
          patientName: "Sneha Patel",
          doctorId: "DOC-102",
          doctorName: "Dr. Vikram Shetty",
          department: "Cardiology",
          appointmentDate: "2026-12-06",
          appointmentTime: "10:00 AM",
          priority: "Urgent",
          appointmentType: "Follow-Up Visit",
          reason: "Routine ECG and blood pressure review",
          consultationFee: 900,
          status: "Waiting"
        },
        {
          appointmentId: "APT-2026-0385",
          patientId: "PT-2026-0248",
          patientName: "Suresh Verma",
          doctorId: "DOC-102",
          doctorName: "Dr. Vikram Shetty",
          department: "Cardiology",
          appointmentDate: "2026-12-06",
          appointmentTime: "10:15 AM",
          priority: "Emergency",
          appointmentType: "Walk-In Emergency",
          reason: "Acute chest discomfort triage",
          consultationFee: 900,
          status: "Emergency"
        },
        {
          appointmentId: "APT-2026-0386",
          patientId: "PT-2026-0246",
          patientName: "Arjun Menon",
          doctorId: "DOC-103",
          doctorName: "Dr. Priya Nair",
          department: "Orthopedics",
          appointmentDate: "2026-12-06",
          appointmentTime: "10:30 AM",
          priority: "Normal",
          appointmentType: "In-Person Consultation",
          reason: "Right knee ligament sprain evaluation",
          consultationFee: 850,
          status: "Scheduled"
        },
        {
          appointmentId: "APT-2026-0387",
          patientId: "PT-2026-0247",
          patientName: "Kavya R",
          doctorId: "DOC-104",
          doctorName: "Dr. Rakesh Bhat",
          department: "Dermatology",
          appointmentDate: "2026-12-06",
          appointmentTime: "11:00 AM",
          priority: "Normal",
          appointmentType: "Diagnostic Lab Review",
          reason: "Skin allergy patch test follow-up",
          consultationFee: 700,
          status: "Consulting"
        },
        {
          appointmentId: "APT-2026-0388",
          patientId: "PT-2026-0249",
          patientName: "Manish Gowda",
          doctorId: "DOC-105",
          doctorName: "Dr. Meera Krishnan",
          department: "Pediatrics",
          appointmentDate: "2026-12-06",
          appointmentTime: "11:30 AM",
          priority: "Normal",
          appointmentType: "In-Person Consultation",
          reason: "Annual pediatric checkup",
          consultationFee: 600,
          status: "Waiting"
        },
        {
          appointmentId: "APT-2026-0381",
          patientId: "PT-2026-0250",
          patientName: "Diya Deshmukh",
          doctorId: "DOC-103",
          doctorName: "Dr. Priya Nair",
          department: "Orthopedics",
          appointmentDate: "2026-12-06",
          appointmentTime: "09:15 AM",
          priority: "Normal",
          appointmentType: "Follow-Up Visit",
          reason: "Post-op mobility assessment",
          consultationFee: 850,
          status: "Completed"
        },
        {
          appointmentId: "APT-2026-0380",
          patientId: "PT-2026-0240",
          patientName: "Neha Prakash",
          doctorId: "DOC-101",
          doctorName: "Dr. Ananya Rao",
          department: "General Medicine",
          appointmentDate: "2026-12-06",
          appointmentTime: "09:00 AM",
          priority: "Senior Citizen",
          appointmentType: "In-Person Consultation",
          reason: "Annual general wellness screen",
          consultationFee: 500,
          status: "Completed"
        },
        {
          appointmentId: "APT-2026-0376",
          patientId: "PT-2026-0238",
          patientName: "Varun Narayanan",
          doctorId: "DOC-102",
          doctorName: "Dr. Vikram Shetty",
          department: "Cardiology",
          appointmentDate: "2026-12-05",
          appointmentTime: "04:30 PM",
          priority: "Normal",
          appointmentType: "In-Person Consultation",
          reason: "Lipid profile & cardiac consult",
          consultationFee: 900,
          status: "Completed"
        },
        {
          appointmentId: "APT-2026-0374",
          patientId: "PT-2026-0236",
          patientName: "Aishwarya Sen",
          doctorId: "DOC-104",
          doctorName: "Dr. Rakesh Bhat",
          department: "Dermatology",
          appointmentDate: "2026-12-05",
          appointmentTime: "03:00 PM",
          priority: "Normal",
          appointmentType: "In-Person Consultation",
          reason: "Dermatology consultation",
          consultationFee: 700,
          status: "Cancelled"
        },
        {
          appointmentId: "APT-2026-0369",
          patientId: "PT-2026-0231",
          patientName: "Rajeshwari Iyer",
          doctorId: "DOC-106",
          doctorName: "Dr. Aravind Kulkarni",
          department: "Neurology",
          appointmentDate: "2026-12-04",
          appointmentTime: "05:00 PM",
          priority: "Normal",
          appointmentType: "In-Person Consultation",
          reason: "Migraine assessment",
          consultationFee: 1100,
          status: "Completed"
        },
        {
          appointmentId: "APT-2026-0365",
          patientId: "PT-2026-0229",
          patientName: "Kiran Hegde",
          doctorId: "DOC-101",
          doctorName: "Dr. Ananya Rao",
          department: "General Medicine",
          appointmentDate: "2026-12-04",
          appointmentTime: "10:45 AM",
          priority: "Normal",
          appointmentType: "In-Person Consultation",
          reason: "General checkup",
          consultationFee: 500,
          status: "Cancelled"
        }
      ],
      queueTokens: [
        {
          tokenNumber: "E-001",
          appointmentId: "APT-2026-0385",
          patientId: "PT-2026-0248",
          patientName: "Suresh Verma",
          doctorName: "Dr. Vikram Shetty",
          department: "Cardiology",
          roomNumber: "Cardiology Bay 1",
          priority: "Emergency",
          appointmentTime: "10:15 AM",
          status: "Emergency",
          triageNote: "Acute chest discomfort",
          sequenceOrder: 1
        },
        {
          tokenNumber: "E-002",
          appointmentId: "APT-2026-0382",
          patientId: "PT-2026-0243",
          patientName: "Deepak Nair",
          doctorName: "Dr. Priya Nair",
          department: "Orthopedics",
          roomNumber: "Trauma Room 1",
          priority: "Emergency",
          appointmentTime: "10:20 AM",
          status: "Emergency",
          triageNote: "Acute ankle fracture triage",
          sequenceOrder: 2
        },
        {
          tokenNumber: "A-012",
          appointmentId: "APT-2026-0383",
          patientId: "PT-2026-0244",
          patientName: "Rohan Kumar",
          doctorName: "Dr. Ananya Rao",
          department: "General Medicine",
          roomNumber: "Room 102",
          priority: "Normal",
          appointmentTime: "09:30 AM",
          status: "Consulting",
          triageNote: "Primary OPD consultation",
          sequenceOrder: 3
        },
        {
          tokenNumber: "A-015",
          appointmentId: "APT-2026-0387",
          patientId: "PT-2026-0247",
          patientName: "Kavya R",
          doctorName: "Dr. Rakesh Bhat",
          department: "Dermatology",
          roomNumber: "Room 109",
          priority: "Normal",
          appointmentTime: "11:00 AM",
          status: "Consulting",
          triageNote: "Lab review",
          sequenceOrder: 4
        },
        {
          tokenNumber: "A-013",
          appointmentId: "APT-2026-0384",
          patientId: "PT-2026-0245",
          patientName: "Sneha Patel",
          doctorName: "Dr. Vikram Shetty",
          department: "Cardiology",
          roomNumber: "Room 204",
          priority: "Urgent",
          appointmentTime: "10:00 AM",
          status: "Waiting",
          triageNote: "Cardiology follow-up",
          sequenceOrder: 5
        },
        {
          tokenNumber: "A-014",
          appointmentId: "APT-2026-0386",
          patientId: "PT-2026-0246",
          patientName: "Arjun Menon",
          doctorName: "Dr. Priya Nair",
          department: "Orthopedics",
          roomNumber: "Room 208",
          priority: "Normal",
          appointmentTime: "10:30 AM",
          status: "Waiting",
          triageNote: "Orthopedic consultation",
          sequenceOrder: 6
        },
        {
          tokenNumber: "A-016",
          appointmentId: "APT-2026-0388",
          patientId: "PT-2026-0249",
          patientName: "Manish Gowda",
          doctorName: "Dr. Meera Krishnan",
          department: "Pediatrics",
          roomNumber: "Room 105",
          priority: "Normal",
          appointmentTime: "11:30 AM",
          status: "Waiting",
          triageNote: "Pediatric checkup",
          sequenceOrder: 7
        },
        {
          tokenNumber: "A-011",
          appointmentId: "APT-2026-0381",
          patientId: "PT-2026-0250",
          patientName: "Diya Deshmukh",
          doctorName: "Dr. Priya Nair",
          department: "Orthopedics",
          roomNumber: "Room 208",
          priority: "Normal",
          appointmentTime: "09:15 AM",
          status: "Completed",
          triageNote: "Completed post-op review",
          sequenceOrder: 8
        },
        {
          tokenNumber: "A-010",
          appointmentId: "APT-2026-0380",
          patientId: "PT-2026-0240",
          patientName: "Neha Prakash",
          doctorName: "Dr. Ananya Rao",
          department: "General Medicine",
          roomNumber: "Room 102",
          priority: "Senior Citizen",
          appointmentTime: "09:00 AM",
          status: "Completed",
          triageNote: "Completed wellness check",
          sequenceOrder: 9
        }
      ]
    };
  }

  function loadStore() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.patients) && Array.isArray(parsed.doctors)) {
          return parsed;
        }
      }
    } catch (_) {
      if (memoryFallback) return memoryFallback;
    }
    const seed = createSeedData();
    saveStore(seed);
    return seed;
  }

  function saveStore(store) {
    memoryFallback = store;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (_) {
      // Ignore storage quota errors in restricted browser modes
    }
  }

  function resetDemoStore() {
    const seed = createSeedData();
    saveStore(seed);
    return seed;
  }

  // ---------- Queue Priority Sorting ----------
  function statusRank(status) {
    if (status === "Emergency") return 0;
    if (status === "Consulting") return 1;
    if (status === "Waiting") return 2;
    return 3;
  }

  function priorityRank(priority) {
    if (priority === "Emergency" || priority === "Critical Triage") return 0;
    if (priority === "Urgent") return 1;
    if (priority === "Senior Citizen") return 2;
    return 3;
  }

  function sortQueueTokens(tokens) {
    return [...tokens].sort((a, b) => {
      const s = statusRank(a.status) - statusRank(b.status);
      if (s !== 0) return s;
      const p = priorityRank(a.priority) - priorityRank(b.priority);
      if (p !== 0) return p;
      return (a.sequenceOrder || 0) - (b.sequenceOrder || 0);
    });
  }

  function mapHistoryStatus(rawStatus) {
    if (rawStatus === "Completed") return "Completed";
    if (rawStatus === "Cancelled") return "Cancelled";
    return "Pending";
  }

  // ---------- Local Demo Service Methods ----------
  const DemoService = {
    getDashboardSummary() {
      const store = loadStore();
      const availableDocs = store.doctors.filter((d) => d.availability.toLowerCase() === "available");
      const todayAppointments = store.appointments.slice(0, 6);
      const sortedQueue = sortQueueTokens(store.queueTokens);

      let consulting = 0;
      let waiting = 0;
      let completed = 0;
      let activeToken = null;
      sortedQueue.forEach((t) => {
        if (t.status === "Consulting") {
          consulting++;
          if (!activeToken) activeToken = t;
        } else if (t.status === "Waiting" || t.status === "Emergency") {
          waiting++;
        } else if (t.status === "Completed") {
          completed++;
        }
      });

      return {
        stats: {
          totalPatients: 243 + store.patients.length,
          availableDoctors: availableDocs.length,
          todayAppointments: 29 + todayAppointments.length,
          waitingPatients: waiting
        },
        queueOverview: {
          total: consulting + waiting + completed,
          consulting,
          waiting,
          completed,
          activeToken
        },
        todayAppointments,
        availableDoctors: (availableDocs.length ? availableDocs : store.doctors).slice(0, 4)
      };
    },

    getPatientsPayload() {
      const store = loadStore();
      return {
        nextId: `PT-2026-${String(store.patientCounter + 1).padStart(4, "0")}`,
        totalCount: 243 + store.patients.length,
        patients: store.patients
      };
    },

    addPatient(body) {
      const fullName = String(body.fullName || "").trim();
      const phone = String(body.phone || "").trim();
      const email = String(body.email || "").trim();
      if (!fullName) throw new Error("Full Name is required.");
      if (!phone) throw new Error("Phone Number is required.");
      if (!email) throw new Error("Email Address is required.");

      const store = loadStore();
      store.patientCounter += 1;
      const id = String(body.patientId || "").trim() || `PT-2026-${String(store.patientCounter).padStart(4, "0")}`;

      const patient = {
        id,
        fullName,
        dateOfBirth: String(body.dob || "").trim(),
        age: Number(body.age) || 30,
        gender: String(body.gender || "Other").trim(),
        phone,
        email,
        address: String(body.address || "Bengaluru").trim(),
        bloodGroup: String(body.bloodGroup || "O+").trim(),
        emergencyContact: String(body.emergencyContact || "Clinic Desk").trim(),
        patientType: String(body.patientType || "Outpatient").trim(),
        medicalHistory: String(body.medicalHistory || "").trim()
      };

      store.patients.unshift(patient);
      saveStore(store);
      return {
        message: `Patient ${patient.fullName} (${patient.id}) saved locally in demo mode!`,
        patient
      };
    },

    getDoctorsPayload() {
      const store = loadStore();
      const generalDoctors = store.doctors.filter((d) => d.category === "GeneralDoctor").length;
      const specialistDoctors = store.doctors.length - generalDoctors;
      const availableDoctors = store.doctors.filter((d) => d.availability.toLowerCase() === "available").length;

      return {
        nextId: `DOC-${String(store.doctorCounter + 1).padStart(3, "0")}`,
        stats: {
          totalDoctors: store.doctors.length,
          generalDoctors,
          specialistDoctors,
          availableDoctors
        },
        doctors: store.doctors
      };
    },

    addDoctor(body) {
      const fullName = String(body.doctorName || "").trim();
      const specialization = String(body.specialization || "").trim();
      const department = String(body.department || "").trim();
      if (!fullName) throw new Error("Doctor Full Name is required.");
      if (!specialization) throw new Error("Specialization is required.");
      if (!department) throw new Error("Department is required.");

      const store = loadStore();
      store.doctorCounter += 1;
      const id = String(body.doctorId || "").trim() || `DOC-${String(store.doctorCounter).padStart(3, "0")}`;
      const category = String(body.doctorCategory || "GeneralDoctor").trim();
      const doctor = {
        id,
        fullName,
        phone: String(body.phone || "+91 98450 00199").trim(),
        email: `${fullName.toLowerCase().replace(/[^a-z]+/g, ".")}@mediqueue.in`,
        category,
        specialization,
        department,
        experienceYears: Number(body.experience) || 5,
        consultationFee: Number(body.consultationFee) || 500,
        availability: String(body.availability || "Available").trim(),
        roomNumber: `Room ${100 + store.doctorCounter}`,
        slotMinutes: category === "GeneralDoctor" ? 15 : 25,
        avatarPath: category === "GeneralDoctor" ? "images/doc-ananya.svg" : "images/doc-vikram.svg"
      };

      store.doctors.push(doctor);
      saveStore(store);
      return {
        message: `${doctor.fullName} (${doctor.category}) added locally in demo mode!`,
        doctor
      };
    },

    updateDoctorStatus(doctorId, availability) {
      const store = loadStore();
      const doc = store.doctors.find((d) => d.id.toLowerCase() === String(doctorId).toLowerCase());
      if (!doc) throw new Error("Doctor not found.");
      doc.availability = availability;
      saveStore(store);
      return {
        message: `${doc.fullName} is now marked as ${availability}.`,
        doctor: doc
      };
    },

    getAppointmentsPayload() {
      const store = loadStore();
      const upcoming = store.appointments.filter(
        (a) => a.status !== "Completed" && a.status !== "Cancelled"
      );
      return {
        nextId: `APT-2026-${String(store.appointmentCounter + 1).padStart(4, "0")}`,
        nextToken: `A-${String(store.standardTokenCounter + 1).padStart(3, "0")}`,
        appointments: upcoming,
        doctors: store.doctors
      };
    },

    bookAppointment(body) {
      const patientId = String(body.patientId || "").trim();
      const patientName = String(body.patientName || "").trim();
      const doctorKey = String(body.doctor || "").trim();
      const appointmentTime = String(body.appointmentTime || "").trim();
      const reason = String(body.reason || "").trim();

      if (!patientId) throw new Error("Patient ID is required.");
      if (!patientName) throw new Error("Patient Name is required.");
      if (!doctorKey) throw new Error("Please select a doctor.");
      if (!appointmentTime) throw new Error("Please select an appointment time.");
      if (!reason) throw new Error("Reason for Visit is required.");

      const store = loadStore();
      const doc =
        store.doctors.find((d) => d.id.toLowerCase() === doctorKey.toLowerCase() || d.fullName.toLowerCase() === doctorKey.toLowerCase()) ||
        store.doctors[0];

      store.appointmentCounter += 1;
      const appointmentId =
        String(body.appointmentId || "").trim() || `APT-2026-${String(store.appointmentCounter).padStart(4, "0")}`;
      const priority = String(body.priority || "Normal").trim();
      const isEmergency = priority.toLowerCase() === "emergency";
      const status = isEmergency ? "Emergency" : "Waiting";

      const appointment = {
        appointmentId,
        patientId,
        patientName,
        doctorId: doc.id,
        doctorName: doc.fullName,
        department: String(body.department || doc.department).trim(),
        appointmentDate: String(body.appointmentDate || "2026-12-06").trim(),
        appointmentTime,
        priority,
        appointmentType: String(body.appointmentType || "In-Person Consultation").trim(),
        reason,
        consultationFee: doc.consultationFee,
        status
      };
      store.appointments.unshift(appointment);

      let tokenNumber;
      if (isEmergency) {
        store.emergencyTokenCounter += 1;
        tokenNumber = `E-${String(store.emergencyTokenCounter).padStart(3, "0")}`;
      } else {
        store.standardTokenCounter += 1;
        tokenNumber = `A-${String(store.standardTokenCounter).padStart(3, "0")}`;
      }
      store.sequenceCounter += 1;

      const token = {
        tokenNumber,
        appointmentId,
        patientId,
        patientName,
        doctorName: doc.fullName,
        department: appointment.department,
        roomNumber: doc.roomNumber,
        priority,
        appointmentTime,
        status: isEmergency ? "Emergency" : "Waiting",
        triageNote: reason,
        sequenceOrder: store.sequenceCounter
      };
      store.queueTokens.push(token);
      saveStore(store);

      return {
        message: `Appointment ${appointmentId} booked! Live Token ${tokenNumber} added to Queue.`,
        appointment,
        token
      };
    },

    updateAppointmentStatus(appointmentId, status) {
      const store = loadStore();
      const apt = store.appointments.find((a) => a.appointmentId.toLowerCase() === String(appointmentId).toLowerCase());
      if (!apt) throw new Error("Appointment not found.");
      apt.status = status;
      store.queueTokens.forEach((t) => {
        if (t.appointmentId.toLowerCase() === apt.appointmentId.toLowerCase()) {
          t.status = status === "Cancelled" ? "Completed" : status;
        }
      });
      saveStore(store);
      return {
        message: `Appointment ${apt.appointmentId} marked as ${status}.`,
        appointment: apt
      };
    },

    getQueuePayload() {
      const store = loadStore();
      const sorted = sortQueueTokens(store.queueTokens);
      let waiting = 0;
      let consulting = 0;
      let completed = 0;
      let currentConsultation = null;
      let nextToken = null;
      const emergencyQueue = [];

      sorted.forEach((t) => {
        if (t.status === "Emergency") {
          waiting++;
          emergencyQueue.push(t);
        } else if (t.status === "Consulting") {
          consulting++;
          if (!currentConsultation) currentConsultation = t;
        } else if (t.status === "Waiting") {
          waiting++;
          if (!nextToken) nextToken = t;
        } else if (t.status === "Completed") {
          completed++;
        }
      });

      return {
        stats: { total: sorted.length, waiting, consulting, completed },
        currentConsultation,
        nextToken,
        emergencyQueue,
        queue: sorted
      };
    },

    callNextToken() {
      const store = loadStore();
      const active = store.queueTokens.find((t) => t.status === "Consulting");
      if (active) {
        active.status = "Completed";
        const apt = store.appointments.find((a) => a.appointmentId === active.appointmentId);
        if (apt) apt.status = "Completed";
      }

      const candidates = sortQueueTokens(
        store.queueTokens.filter((t) => t.status === "Emergency" || t.status === "Waiting")
      );
      const next = candidates[0];
      if (!next) {
        saveStore(store);
        return { message: "All waiting patients have been consulted!" };
      }

      next.status = "Consulting";
      const nextApt = store.appointments.find((a) => a.appointmentId === next.appointmentId);
      if (nextApt) nextApt.status = "Consulting";
      saveStore(store);
      return {
        message: `Now calling Token ${next.tokenNumber} (${next.patientName}).`,
        token: next
      };
    },

    updateQueueStatus(tokenNumber, status) {
      const store = loadStore();
      const token = store.queueTokens.find((t) => t.tokenNumber.toLowerCase() === String(tokenNumber).toLowerCase());
      if (!token) throw new Error("Queue token not found.");
      token.status = status;
      const apt = store.appointments.find((a) => a.appointmentId === token.appointmentId);
      if (apt) apt.status = status;
      saveStore(store);
      return {
        message: `Token ${token.tokenNumber} updated to ${status}.`,
        token
      };
    },

    getHistoryPayload(filters = {}) {
      const store = loadStore();
      const q = String(filters.query || "").trim().toLowerCase();
      const dept = String(filters.department || "").trim();
      const st = String(filters.status || "").trim();
      const dt = String(filters.date || "").trim();

      let completedCount = 0;
      let cancelledCount = 0;
      let pendingCount = 0;
      const records = [];

      store.appointments.forEach((a) => {
        const mapped = mapHistoryStatus(a.status);
        if (mapped === "Completed") completedCount++;
        else if (mapped === "Cancelled") cancelledCount++;
        else pendingCount++;

        if (q) {
          const hay = `${a.appointmentId} ${a.patientName} ${a.doctorName} ${a.department}`.toLowerCase();
          if (!hay.includes(q)) return;
        }
        if (dept && a.department.toLowerCase() !== dept.toLowerCase()) return;
        if (st && mapped.toLowerCase() !== st.toLowerCase()) return;
        if (dt && a.appointmentDate !== dt) return;

        records.push({ ...a, historyStatus: mapped });
      });

      return {
        stats: {
          totalAppointments: 1236 + store.appointments.length,
          completedAppointments: 1090 + completedCount,
          cancelledAppointments: 60 + cancelledCount,
          pendingAppointments: 86 + pendingCount
        },
        records
      };
    }
  };

  // ---------- UI Helpers ----------
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initials(name) {
    const parts = String(name || "?").trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function avatarClass(name) {
    let sum = 0;
    for (const ch of String(name || "")) sum += ch.charCodeAt(0);
    return AVATAR_COLORS[sum % AVATAR_COLORS.length];
  }

  function statusBadge(status) {
    const s = String(status || "");
    const lower = s.toLowerCase();
    let cls = "badge-general";
    if (lower === "consulting" || lower === "in consultation" || lower === "follow-up") cls = "badge-consulting";
    else if (lower === "waiting" || lower === "pending" || lower === "urgent") cls = "badge-waiting";
    else if (lower === "scheduled" || lower === "inpatient") cls = "badge-scheduled";
    else if (lower === "completed" || lower === "available") cls = "badge-completed";
    else if (lower === "emergency" || lower === "cancelled" || lower === "priority triage") cls = "badge-emergency";
    else if (lower === "afternoon shift" || lower === "on leave") cls = "badge-break";
    return `<span class="badge ${cls}">${escapeHtml(s)}</span>`;
  }

  function showToast(message, isError = false) {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = "toast" + (isError ? " toast-error" : "");
    toast.innerHTML = `<span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4200);
  }

  function pad2(n) {
    return String(Number(n) || 0).padStart(2, "0");
  }

  function wireTableSearch(inputSelector, tableBodySelector) {
    const input = document.querySelector(inputSelector);
    if (!input) return;
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      const rows = document.querySelectorAll(`${tableBodySelector} tr`);
      rows.forEach((row) => {
        row.style.display = row.textContent.toLowerCase().includes(q) ? "" : "none";
      });
    });
  }

  function injectDemoIndicator() {
    const headerActions = document.querySelector(".header-actions");
    if (headerActions && !document.querySelector(".demo-mode-pill")) {
      const badge = document.createElement("span");
      badge.className = "demo-mode-pill";
      badge.title = "Frontend Presentation Demo: All changes are stored locally in browser localStorage.";
      badge.innerHTML = `<span class="demo-mode-dot" aria-hidden="true"></span><span>Demo Mode – Data stored locally</span>`;
      const adminProfile = headerActions.querySelector(".admin-profile");
      if (adminProfile) {
        headerActions.insertBefore(badge, adminProfile);
      } else {
        headerActions.appendChild(badge);
      }
    }

    const settingsBody = document.querySelector("#settings-modal .css-modal-body");
    if (settingsBody && !document.getElementById("reset-demo-btn")) {
      const row = document.createElement("div");
      row.className = "setting-row";
      row.innerHTML = `
        <div>
          <span>Demo Local Storage</span><br>
          <small>Restore default sample patients, doctors &amp; queue</small>
        </div>
        <button type="button" id="reset-demo-btn" class="btn btn-outline btn-sm">Reset Demo Data</button>
      `;
      settingsBody.appendChild(row);
      document.getElementById("reset-demo-btn").addEventListener("click", () => {
        resetDemoStore();
        window.location.hash = "";
        showToast("Demo data restored to default sample clinic records.");
        setTimeout(() => window.location.reload(), 450);
      });
    }
  }

  // ---------- Page 1: Dashboard (index.html) ----------
  function initDashboard() {
    const data = DemoService.getDashboardSummary();
    const { stats, queueOverview, todayAppointments, availableDoctors } = data;

    document.getElementById("stat-total-patients").textContent = stats.totalPatients;
    document.getElementById("stat-available-doctors").textContent = pad2(stats.availableDoctors);
    document.getElementById("stat-today-appointments").textContent = pad2(stats.todayAppointments);
    document.getElementById("stat-waiting-patients").textContent = pad2(stats.waitingPatients);

    const total = queueOverview.total || 1;
    const deg1 = (queueOverview.consulting / total) * 360;
    const deg2 = deg1 + (queueOverview.waiting / total) * 360;
    const donut = document.getElementById("dashboard-donut");
    if (donut) {
      donut.style.background = `conic-gradient(#2596E8 0deg ${deg1.toFixed(1)}deg, #F59E0B ${deg1.toFixed(1)}deg ${deg2.toFixed(1)}deg, #34C38F ${deg2.toFixed(1)}deg 360deg)`;
    }
    document.getElementById("donut-total-count").textContent = queueOverview.total;
    document.getElementById("legend-consulting-count").textContent = pad2(queueOverview.consulting);
    document.getElementById("legend-waiting-count").textContent = pad2(queueOverview.waiting);
    document.getElementById("legend-completed-count").textContent = pad2(queueOverview.completed);

    if (queueOverview.activeToken) {
      document.getElementById("active-token-summary").innerHTML =
        `Active Token: <strong style="color: var(--navy-primary);">${escapeHtml(queueOverview.activeToken.tokenNumber)}</strong> (${escapeHtml(queueOverview.activeToken.roomNumber)})`;
    }

    const tbody = document.getElementById("dashboard-appointments-body");
    tbody.innerHTML = todayAppointments.map((a) => `
      <tr>
        <td>
          <div class="user-cell">
            <span class="avatar-initials ${avatarClass(a.patientName)}">${escapeHtml(initials(a.patientName))}</span>
            <span>${escapeHtml(a.patientName)}</span>
          </div>
        </td>
        <td>${escapeHtml(a.doctorName)}</td>
        <td>${escapeHtml(a.department)}</td>
        <td>${escapeHtml(a.appointmentTime)}</td>
        <td>${statusBadge(a.status)}</td>
      </tr>
    `).join("");

    const docGrid = document.getElementById("dashboard-doctors-grid");
    docGrid.innerHTML = availableDoctors.map((d) => `
      <article class="doctor-card">
        <div class="doctor-card-top">
          <img src="${escapeHtml(d.avatarPath)}" alt="${escapeHtml(d.fullName)}" class="doctor-avatar">
          <div class="doctor-meta">
            <h3 class="doctor-name">${escapeHtml(d.fullName)}</h3>
            <p class="doctor-role">${escapeHtml(d.specialization.split("(")[0].trim())}</p>
            <p class="doctor-dept">${escapeHtml(d.department)}</p>
          </div>
        </div>
        <div class="doctor-card-footer">
          <span class="badge badge-available"><span class="badge-dot"></span>${escapeHtml(d.availability)}</span>
          <a href="appointments.html?doctor=${encodeURIComponent(d.id)}" class="btn-icon" title="Book Appointment with ${escapeHtml(d.fullName)}" aria-label="Book appointment with ${escapeHtml(d.fullName)}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          </a>
        </div>
      </article>
    `).join("");

    wireTableSearch(".search-input", "#dashboard-appointments-body");
  }

  // ---------- Page 2: Patients (patients.html) ----------
  function initPatients() {
    const form = document.getElementById("patient-form");
    const tbody = document.getElementById("patients-directory-body");
    const idInput = document.getElementById("patient-id");
    const nextPill = document.getElementById("next-patient-pill");
    const countFooter = document.getElementById("patients-count-footer");

    function loadPatients() {
      const data = DemoService.getPatientsPayload();
      if (idInput) idInput.value = data.nextId;
      if (nextPill) nextPill.textContent = `Next Auto ID: ${data.nextId}`;
      if (countFooter) {
        countFooter.innerHTML = `Showing <strong>1–${data.patients.length}</strong> of <strong>${data.totalCount}</strong> registered patients`;
      }
      tbody.innerHTML = data.patients.map((p) => `
        <tr>
          <td><span class="code-pill">${escapeHtml(p.id)}</span></td>
          <td>
            <div class="user-cell">
              <span class="avatar-initials ${avatarClass(p.fullName)}">${escapeHtml(initials(p.fullName))}</span>
              <div>
                <span>${escapeHtml(p.fullName)}</span>
                <span class="user-cell-sub">${escapeHtml(p.address)}</span>
              </div>
            </div>
          </td>
          <td>${pad2(p.age)} yrs / ${escapeHtml(p.gender)}</td>
          <td><span class="badge badge-emergency">${escapeHtml(p.bloodGroup)}</span></td>
          <td>${escapeHtml(p.phone)}<span class="user-cell-sub">${escapeHtml(p.email)}</span></td>
          <td>${statusBadge(p.patientType)}</td>
          <td>${escapeHtml(p.emergencyContact)}</td>
          <td>${escapeHtml(p.medicalHistory || "No chronic notes")}</td>
        </tr>
      `).join("");
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(form).entries());
      try {
        const res = DemoService.addPatient(payload);
        showToast(res.message);
        form.reset();
        loadPatients();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    loadPatients();
    wireTableSearch(".search-input", "#patients-directory-body");
  }

  // ---------- Page 3: Doctors (doctors.html) ----------
  function initDoctors() {
    const form = document.getElementById("doctor-form");
    const cardsGrid = document.getElementById("doctors-cards-grid");
    const tbody = document.getElementById("doctors-directory-body");

    function loadDoctors() {
      const data = DemoService.getDoctorsPayload();
      const { stats, doctors, nextId } = data;
      document.getElementById("stat-total-doctors").textContent = pad2(stats.totalDoctors);
      document.getElementById("stat-general-doctors").textContent = pad2(stats.generalDoctors);
      document.getElementById("stat-specialist-doctors").textContent = pad2(stats.specialistDoctors);
      document.getElementById("stat-available-doctors").textContent = pad2(stats.availableDoctors);
      const docIdInput = document.getElementById("doc-id");
      const nextPill = document.getElementById("next-doctor-pill");
      if (docIdInput) docIdInput.value = nextId;
      if (nextPill) nextPill.textContent = `Next ID: ${nextId}`;

      cardsGrid.innerHTML = doctors.map((d) => {
        const catBadge = d.category === "GeneralDoctor" ? "badge-general" : "badge-specialist";
        const nextToggle = d.availability === "Available" ? "In Consultation" : "Available";
        return `
          <article class="doctor-detail-card">
            <div class="doctor-detail-header">
              <img src="${escapeHtml(d.avatarPath)}" alt="${escapeHtml(d.fullName)}" class="doctor-avatar-lg">
              <div class="doctor-meta">
                <div class="doctor-id-row">
                  <span class="code-pill">${escapeHtml(d.id)}</span>
                  <span class="badge ${catBadge}">${escapeHtml(d.category)}</span>
                </div>
                <h3 class="doctor-name">${escapeHtml(d.fullName)}</h3>
                <p class="doctor-role">${escapeHtml(d.specialization)}</p>
                <p class="doctor-dept">${escapeHtml(d.department)} &bull; ${escapeHtml(d.roomNumber)}</p>
              </div>
            </div>
            <div class="doctor-specs-grid">
              <div class="spec-item">
                <span class="spec-label">Experience</span>
                <span class="spec-value">${pad2(d.experienceYears)} Years</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Consultation Fee</span>
                <span class="spec-value">&#8377;${Number(d.consultationFee).toLocaleString("en-IN")}</span>
              </div>
            </div>
            <div class="doctor-card-footer">
              ${statusBadge(d.availability)}
              <div class="action-group">
                <button type="button" class="btn-xs" data-toggle-doc="${escapeHtml(d.id)}" data-next-status="${escapeHtml(nextToggle)}">
                  Set ${escapeHtml(nextToggle === "Available" ? "Available" : "Busy")}
                </button>
                <a href="appointments.html?doctor=${encodeURIComponent(d.id)}" class="btn btn-outline btn-sm">Book Slot</a>
              </div>
            </div>
          </article>
        `;
      }).join("");

      tbody.innerHTML = doctors.map((d) => {
        const catBadge = d.category === "GeneralDoctor" ? "badge-general" : "badge-specialist";
        return `
          <tr>
            <td><span class="code-pill">${escapeHtml(d.id)}</span></td>
            <td>
              <div class="user-cell">
                <img src="${escapeHtml(d.avatarPath)}" alt="${escapeHtml(d.fullName)}" class="avatar-sm">
                <span>${escapeHtml(d.fullName)}</span>
              </div>
            </td>
            <td><span class="badge ${catBadge}">${escapeHtml(d.category)}</span></td>
            <td>${escapeHtml(d.specialization)}</td>
            <td>${escapeHtml(d.department)}</td>
            <td>${pad2(d.experienceYears)} Years</td>
            <td><strong>&#8377;${Number(d.consultationFee).toLocaleString("en-IN")}</strong></td>
            <td>${statusBadge(d.availability)}</td>
          </tr>
        `;
      }).join("");
    }

    cardsGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-toggle-doc]");
      if (!btn) return;
      try {
        const res = DemoService.updateDoctorStatus(btn.dataset.toggleDoc, btn.dataset.nextStatus);
        showToast(res.message);
        loadDoctors();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(form).entries());
      try {
        const res = DemoService.addDoctor(payload);
        showToast(res.message);
        form.reset();
        loadDoctors();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    loadDoctors();
    wireTableSearch(".search-input", "#doctors-directory-body");
  }

  // ---------- Page 4: Appointments (appointments.html) ----------
  function initAppointments() {
    const form = document.getElementById("appointment-form");
    const docSelect = document.getElementById("apt-doctor");
    const deptSelect = document.getElementById("apt-dept");
    const tbody = document.getElementById("upcoming-appointments-body");
    let doctorsCache = [];

    function updateSummaryPanel() {
      const selectedDoc = doctorsCache.find((d) => d.id === docSelect.value) || doctorsCache[0];
      const aptId = document.getElementById("apt-id").value || "APT-2026-0389";
      const dateVal = document.getElementById("apt-date").value || "2026-12-06";
      const timeVal = document.getElementById("apt-time").value || "12:00 PM";
      const priorityVal = document.getElementById("apt-priority").value || "Normal";
      const typeVal = document.getElementById("apt-type").value || "In-Person Consultation";

      if (selectedDoc) {
        document.getElementById("sum-doctor-avatar").src = selectedDoc.avatarPath;
        document.getElementById("sum-doctor-name").textContent = selectedDoc.fullName;
        document.getElementById("sum-doctor-dept").textContent = `${selectedDoc.department} • ${selectedDoc.roomNumber}`;
        const fee = Number(selectedDoc.consultationFee);
        document.getElementById("sum-doc-fee").textContent = `₹${fee.toFixed(2)}`;
        document.getElementById("sum-total-fee").textContent = `₹${(fee + 50).toFixed(2)}`;
        document.getElementById("sum-slot-time").textContent = `${timeVal} (${selectedDoc.slotMinutes} mins)`;
      }
      document.getElementById("sum-apt-id").textContent = aptId;
      document.getElementById("sum-date").textContent = dateVal;
      document.getElementById("sum-priority").innerHTML = statusBadge(priorityVal);
      document.getElementById("sum-type").textContent = typeVal;
    }

    function loadAppointments() {
      const data = DemoService.getAppointmentsPayload();
      doctorsCache = data.doctors || [];
      document.getElementById("apt-id").value = data.nextId;
      document.getElementById("sum-est-token").textContent = data.nextToken;

      const currentVal = docSelect.value;
      docSelect.innerHTML = `<option value="">Choose a doctor</option>` + doctorsCache.map((d) =>
        `<option value="${escapeHtml(d.id)}">${escapeHtml(d.fullName)} – ${escapeHtml(d.specialization.split("(")[0].trim())} (₹${d.consultationFee})</option>`
      ).join("");

      const params = new URLSearchParams(window.location.search);
      const urlDoc = params.get("doctor");
      if (urlDoc && doctorsCache.some((d) => d.id === urlDoc)) {
        docSelect.value = urlDoc;
        const matched = doctorsCache.find((d) => d.id === urlDoc);
        if (matched) deptSelect.value = matched.department;
      } else if (currentVal) {
        docSelect.value = currentVal;
      }

      tbody.innerHTML = data.appointments.map((a) => `
        <tr>
          <td><span class="code-pill">${escapeHtml(a.appointmentId)}</span></td>
          <td>
            <div class="user-cell">
              <span class="avatar-initials ${avatarClass(a.patientName)}">${escapeHtml(initials(a.patientName))}</span>
              <div>
                <span>${escapeHtml(a.patientName)}</span>
                <span class="user-cell-sub">${escapeHtml(a.patientId)}</span>
              </div>
            </div>
          </td>
          <td>${escapeHtml(a.doctorName)}</td>
          <td>${escapeHtml(a.department)}</td>
          <td>${escapeHtml(a.appointmentDate)} &bull; ${escapeHtml(a.appointmentTime)}</td>
          <td>${statusBadge(a.priority)}</td>
          <td>${escapeHtml(a.appointmentType)}</td>
          <td>${statusBadge(a.status)}</td>
        </tr>
      `).join("");

      updateSummaryPanel();
    }

    docSelect.addEventListener("change", () => {
      const doc = doctorsCache.find((d) => d.id === docSelect.value);
      if (doc) deptSelect.value = doc.department;
      updateSummaryPanel();
    });

    ["apt-id", "apt-date", "apt-time", "apt-priority", "apt-type"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", updateSummaryPanel);
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(form).entries());
      try {
        const res = DemoService.bookAppointment(payload);
        showToast(res.message);
        form.reset();
        document.getElementById("apt-date").value = "2026-12-06";
        loadAppointments();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    loadAppointments();
    wireTableSearch(".search-input", "#upcoming-appointments-body");
  }

  // ---------- Page 5: Patient Queue (queue.html) ----------
  function initQueue() {
    const callNextBtn = document.getElementById("call-next-btn");
    const tbody = document.getElementById("queue-table-body");

    function loadQueue() {
      const data = DemoService.getQueuePayload();
      const { stats, currentConsultation, nextToken, emergencyQueue, queue } = data;

      document.getElementById("q-stat-total").textContent = pad2(stats.total);
      document.getElementById("q-stat-waiting").textContent = pad2(stats.waiting);
      document.getElementById("q-stat-consulting").textContent = pad2(stats.consulting);
      document.getElementById("q-stat-completed").textContent = pad2(stats.completed);

      if (currentConsultation) {
        document.getElementById("now-token").textContent = currentConsultation.tokenNumber;
        document.getElementById("now-patient").textContent = currentConsultation.patientName;
        document.getElementById("now-meta").textContent = `Patient ID: ${currentConsultation.patientId} • ${currentConsultation.roomNumber}`;
        document.getElementById("now-doctor").textContent = currentConsultation.doctorName;
        document.getElementById("now-dept").textContent = currentConsultation.department;
        document.getElementById("now-time").textContent = currentConsultation.appointmentTime;
        document.getElementById("now-status-wrap").innerHTML = statusBadge(currentConsultation.status);
      } else {
        document.getElementById("now-token").textContent = "---";
        document.getElementById("now-patient").textContent = "No active consultation";
        document.getElementById("now-meta").textContent = "Click 'Call Next Token' to begin";
        document.getElementById("now-doctor").textContent = "—";
        document.getElementById("now-dept").textContent = "—";
        document.getElementById("now-time").textContent = "—";
        document.getElementById("now-status-wrap").innerHTML = statusBadge("Waiting");
      }

      document.getElementById("next-up-label").innerHTML = nextToken
        ? `Next in Queue: <strong style="color:#FFFFFF;">${escapeHtml(nextToken.tokenNumber)} (${escapeHtml(nextToken.patientName)})</strong>`
        : "Queue clear — no waiting tokens";

      document.getElementById("emergency-count-badge").innerHTML =
        `<span class="emergency-dot" aria-hidden="true"></span> ${emergencyQueue.length} Active`;
      const emergList = document.getElementById("emergency-list-container");
      emergList.innerHTML = emergencyQueue.length
        ? emergencyQueue.map((item) => `
          <div class="emergency-item">
            <div>
              <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
                <span class="token-pill token-emergency">${escapeHtml(item.tokenNumber)}</span>
                <span class="emergency-patient-name">${escapeHtml(item.patientName)}</span>
              </div>
              <p class="emergency-note">${escapeHtml(item.triageNote)} &bull; ${escapeHtml(item.doctorName)} (${escapeHtml(item.department)})</p>
            </div>
            <button type="button" class="btn-xs btn-xs-danger" data-q-token="${escapeHtml(item.tokenNumber)}" data-q-status="Consulting">Admit Now</button>
          </div>
        `).join("")
        : `<p style="font-size:0.85rem; color:var(--text-secondary);">No active emergency triage patients.</p>`;

      tbody.innerHTML = queue.map((t) => {
        const tokenCls = t.tokenNumber.startsWith("E-") ? "token-pill token-emergency" : "token-pill";
        let actions = "";
        if (t.status === "Waiting" || t.status === "Emergency") {
          actions = `<button type="button" class="btn-xs btn-xs-teal" data-q-token="${escapeHtml(t.tokenNumber)}" data-q-status="Consulting">Start</button>`;
        } else if (t.status === "Consulting") {
          actions = `<button type="button" class="btn-xs btn-xs-teal" data-q-token="${escapeHtml(t.tokenNumber)}" data-q-status="Completed">Complete</button>`;
        } else {
          actions = `<span style="font-size:0.75rem; color:var(--text-muted);">Done</span>`;
        }
        return `
          <tr>
            <td><span class="${tokenCls}">${escapeHtml(t.tokenNumber)}</span></td>
            <td>
              <div class="user-cell">
                <span class="avatar-initials ${avatarClass(t.patientName)}">${escapeHtml(initials(t.patientName))}</span>
                <div>
                  <span>${escapeHtml(t.patientName)}</span>
                  <span class="user-cell-sub">${escapeHtml(t.roomNumber)}</span>
                </div>
              </div>
            </td>
            <td>${escapeHtml(t.doctorName)}</td>
            <td>${escapeHtml(t.priority)}</td>
            <td>${escapeHtml(t.appointmentTime)}</td>
            <td>${statusBadge(t.status)}</td>
            <td><div class="action-group">${actions}</div></td>
          </tr>
        `;
      }).join("");
    }

    if (callNextBtn) {
      callNextBtn.addEventListener("click", () => {
        const res = DemoService.callNextToken();
        showToast(res.message);
        loadQueue();
      });
    }

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-q-token]");
      if (!btn) return;
      try {
        const res = DemoService.updateQueueStatus(btn.dataset.qToken, btn.dataset.qStatus);
        showToast(res.message);
        loadQueue();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    loadQueue();
    wireTableSearch(".search-input", "#queue-table-body");
  }

  // ---------- Page 6: History (history.html) ----------
  function initHistory() {
    const filterForm = document.getElementById("history-filter-form");
    const tbody = document.getElementById("history-table-body");
    const footerCount = document.getElementById("history-count-footer");

    function loadHistory(paramsObj = {}) {
      const data = DemoService.getHistoryPayload(paramsObj);
      const { stats, records } = data;

      document.getElementById("h-stat-total").textContent = Number(stats.totalAppointments).toLocaleString("en-IN");
      document.getElementById("h-stat-completed").textContent = Number(stats.completedAppointments).toLocaleString("en-IN");
      document.getElementById("h-stat-cancelled").textContent = stats.cancelledAppointments;
      document.getElementById("h-stat-pending").textContent = stats.pendingAppointments;

      footerCount.innerHTML = `Showing <strong>${records.length}</strong> matching records (out of <strong>${Number(stats.totalAppointments).toLocaleString("en-IN")}</strong> total)`;

      tbody.innerHTML = records.length
        ? records.map((r) => {
          const isPending = r.historyStatus === "Pending";
          const actionHtml = isPending
            ? `<div class="action-group">
                 <button type="button" class="btn-xs btn-xs-teal" data-apt-id="${escapeHtml(r.appointmentId)}" data-apt-status="Completed">Complete</button>
                 <button type="button" class="btn-xs btn-xs-danger" data-apt-id="${escapeHtml(r.appointmentId)}" data-apt-status="Cancelled">Cancel</button>
               </div>`
            : `<span style="font-size:0.75rem; color:var(--text-muted);">Archived</span>`;
          return `
            <tr>
              <td><span class="code-pill">${escapeHtml(r.appointmentId)}</span></td>
              <td>
                <div class="user-cell">
                  <span class="avatar-initials ${avatarClass(r.patientName)}">${escapeHtml(initials(r.patientName))}</span>
                  <span>${escapeHtml(r.patientName)}</span>
                </div>
              </td>
              <td>${escapeHtml(r.doctorName)}</td>
              <td>${escapeHtml(r.department)}</td>
              <td>${escapeHtml(r.appointmentDate)}</td>
              <td>${escapeHtml(r.appointmentTime)}</td>
              <td><strong>&#8377;${Number(r.consultationFee).toLocaleString("en-IN")}</strong></td>
              <td>${statusBadge(r.historyStatus)}</td>
              <td>${actionHtml}</td>
            </tr>
          `;
        }).join("")
        : `<tr><td colspan="9" style="text-align:center; padding:24px; color:var(--text-secondary);">No appointment records match the current filter.</td></tr>`;
    }

    filterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const params = Object.fromEntries(new FormData(filterForm).entries());
      loadHistory(params);
    });

    filterForm.addEventListener("reset", () => {
      setTimeout(() => loadHistory({}), 0);
    });

    const topSearch = document.querySelector(".top-header .search-input");
    if (topSearch) {
      topSearch.addEventListener("input", () => {
        loadHistory({ query: topSearch.value });
      });
    }

    tbody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-apt-id]");
      if (!btn) return;
      try {
        const res = DemoService.updateAppointmentStatus(btn.dataset.aptId, btn.dataset.aptStatus);
        showToast(res.message);
        const params = Object.fromEntries(new FormData(filterForm).entries());
        loadHistory(params);
      } catch (err) {
        showToast(err.message, true);
      }
    });

    loadHistory({});
  }

  // ---------- Bootstrapper ----------
  document.addEventListener("DOMContentLoaded", () => {
    injectDemoIndicator();
    const page = document.body.dataset.page;
    const runners = {
      dashboard: initDashboard,
      patients: initPatients,
      doctors: initDoctors,
      appointments: initAppointments,
      queue: initQueue,
      history: initHistory
    };
    const fn = runners[page];
    if (fn) {
      fn();
    }
  });
})();
