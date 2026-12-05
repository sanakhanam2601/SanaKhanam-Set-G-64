
package com.example.demo.DAO;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.example.demo.Model.CertificateEntity;
import com.example.demo.Repository.CertificateRepository;

@Component
public class CertificateDAO {

    @Autowired
    CertificateRepository repo;


    // INSERT CERTIFICATE

    public CertificateEntity addCertificate(CertificateEntity certificate) {

        if (repo.existsByCertificateNumber(
                certificate.getCertificateNumber())) {

            throw new RuntimeException(
                    "Certificate number already exists.");
        }

        return repo.save(certificate);
    }


    // GET ALL CERTIFICATES

    public List<CertificateEntity> getAllCertificates() {

        return repo.findAll();
    }


    // GET CERTIFICATE BY ID

    public CertificateEntity getCertificateById(Long id) {

        return repo.findById(id)
                .orElseThrow(() ->
                    new RuntimeException(
                        "Certificate not found with ID: " + id));
    }


    // UPDATE CERTIFICATE

    public CertificateEntity updateCertificate(
            Long id, CertificateEntity certificate) {

        CertificateEntity oldCertificate = repo.findById(id)
                .orElseThrow(() ->
                    new RuntimeException(
                        "Certificate not found with ID: " + id));


        if (repo.existsByCertificateNumberAndCertificateIdNot(
                certificate.getCertificateNumber(), id)) {

            throw new RuntimeException(
                    "Certificate number already exists.");
        }


        oldCertificate.setCertificateNumber(
                certificate.getCertificateNumber());

        oldCertificate.setStudentName(
                certificate.getStudentName());

        oldCertificate.setCourseName(
                certificate.getCourseName());

        oldCertificate.setCertificateType(
                certificate.getCertificateType());

        oldCertificate.setIssueDate(
                certificate.getIssueDate());

        oldCertificate.setGrade(
                certificate.getGrade());

        oldCertificate.setIssuedBy(
                certificate.getIssuedBy());


        return repo.save(oldCertificate);
    }


    // DELETE CERTIFICATE

    public void deleteCertificate(Long id) {

        CertificateEntity certificate = repo.findById(id)
                .orElseThrow(() ->
                    new RuntimeException(
                        "Certificate not found with ID: " + id));

        repo.delete(certificate);
    }

}
