package com.pbms.config;

import java.time.LocalDate;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.pbms.entity.Drug;
import com.pbms.entity.Member;
import com.pbms.entity.Pharmacy;
import com.pbms.entity.User;
import com.pbms.repository.DrugRepository;
import com.pbms.repository.MemberRepository;
import com.pbms.repository.PharmacyRepository;
import com.pbms.repository.UserRepository;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner seedUsers(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.findByUsername("admin").isEmpty()) {
                User admin = new User();
                admin.setUsername("admin");
                admin.setFullName("Administrator");
                admin.setEmail("admin@pbms.local");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRole("ROLE_ADMIN");
                userRepository.save(admin);
                System.out.println("Seeded user: admin / admin123");
            }
        };
    }

    @Bean
    public CommandLineRunner seedMembers(MemberRepository memberRepository) {
        return args -> {
            if (memberRepository.count() == 0) {
                memberRepository.save(
                        member("Ravi Kumar", LocalDate.of(1985, 4, 12), "Male", "Gold PPO", "Active"));
                memberRepository.save(
                        member("Priya Nair", LocalDate.of(1990, 11, 3), "Female", "Silver HMO", "Active"));
                memberRepository.save(
                        member("James Carter", LocalDate.of(1978, 7, 22), "Male", "Bronze HDHP", "Inactive"));
                System.out.println("Seeded members: Ravi Kumar, Priya Nair, James Carter");
            }
        };
    }

    private Member member(String name, LocalDate dateOfBirth, String gender, String plan, String status) {
        Member member = new Member();
        member.setName(name);
        member.setDateOfBirth(dateOfBirth);
        member.setGender(gender);
        member.setPlan(plan);
        member.setStatus(status);
        return member;
    }

    @Bean
    public CommandLineRunner seedDrugs(DrugRepository drugRepository) {
        return args -> {
            if (drugRepository.count() == 0) {
                drugRepository.save(
                        drug("Lisinopril", "Lisinopril", "Prinivil", "Antihypertensive", "10mg", "Tier 1", "Active"));
                drugRepository.save(
                        drug("Atorvastatin", "Atorvastatin", "Lipitor", "Statin", "20mg", "Tier 2", "Active"));
                drugRepository.save(
                        drug("Adalimumab", "Adalimumab", "Humira", "Biologic", "40mg/0.8mL", "Tier 4", "Inactive"));
                System.out.println("Seeded drugs: Lisinopril, Atorvastatin, Adalimumab");
            }
        };
    }

    private Drug drug(String name, String genericName, String brandName, String category, String dosage,
            String formularyTier, String status) {
        Drug drug = new Drug();
        drug.setName(name);
        drug.setGenericName(genericName);
        drug.setBrandName(brandName);
        drug.setCategory(category);
        drug.setDosage(dosage);
        drug.setFormularyTier(formularyTier);
        drug.setStatus(status);
        return drug;
    }

    @Bean
    public CommandLineRunner seedPharmacies(PharmacyRepository pharmacyRepository) {
        return args -> {
            if (pharmacyRepository.count() == 0) {
                pharmacyRepository.save(
                        pharmacy("MedPlus Pharmacy", "1234567890", "12 Elm Street, Springfield", "555-0101", "Active"));
                pharmacyRepository.save(
                        pharmacy("CarePoint Pharmacy", "2345678901", "88 Oak Avenue, Springfield", "555-0102", "Active"));
                pharmacyRepository.save(
                        pharmacy("QuickScript Pharmacy", "3456789012", "5 Maple Road, Shelbyville", "555-0103", "Inactive"));
                System.out.println("Seeded pharmacies: MedPlus Pharmacy, CarePoint Pharmacy, QuickScript Pharmacy");
            }
        };
    }

    private Pharmacy pharmacy(String name, String npi, String address, String phone, String status) {
        Pharmacy pharmacy = new Pharmacy();
        pharmacy.setName(name);
        pharmacy.setNpi(npi);
        pharmacy.setAddress(address);
        pharmacy.setPhone(phone);
        pharmacy.setStatus(status);
        return pharmacy;
    }
}
