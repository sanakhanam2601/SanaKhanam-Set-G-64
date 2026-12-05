
package com.example.demo.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.Model.CertificateEntity;

@Repository
public interface CertificateRepository
        extends JpaRepository<CertificateEntity, Long> {

    boolean existsByCertificateNumber(String certificateNumber);

    boolean existsByCertificateNumberAndCertificateIdNot(
            String certificateNumber, Long certificateId);
}
