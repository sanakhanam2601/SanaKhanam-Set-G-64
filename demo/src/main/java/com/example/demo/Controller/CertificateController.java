
package com.example.demo.Controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.Model.CertificateEntity;
import com.example.demo.Service.CertificateService;

@RestController
@RequestMapping("/api/certificates")
@CrossOrigin(origins = "*")
public class CertificateController {

    @Autowired
    CertificateService service;


    // VALIDATE CERTIFICATE DETAILS

    private boolean isValid(CertificateEntity certificate) {

        return certificate.getCertificateNumber() != null
                && !certificate.getCertificateNumber().trim().isEmpty()

                && certificate.getStudentName() != null
                && !certificate.getStudentName().trim().isEmpty()

                && certificate.getCourseName() != null
                && !certificate.getCourseName().trim().isEmpty()

                && certificate.getCertificateType() != null
                && !certificate.getCertificateType().trim().isEmpty()

                && certificate.getIssueDate() != null

                && certificate.getGrade() != null
                && !certificate.getGrade().trim().isEmpty()

                && certificate.getIssuedBy() != null
                && !certificate.getIssuedBy().trim().isEmpty();
    }


    // POST - ADD CERTIFICATE

    @PostMapping
    public ResponseEntity<?> addCertificate(
            @RequestBody CertificateEntity certificate) {

        try {

            if (!isValid(certificate)) {

                return ResponseEntity.badRequest()
                        .body("Please provide all certificate details.");
            }

            certificate.setCertificateId(null);

            CertificateEntity result =
                    service.addCertificate(certificate);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(result);

        } catch (RuntimeException e) {

            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(e.getMessage());

        } catch (Exception e) {

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error adding certificate: " + e.getMessage());
        }
    }


    // GET - DISPLAY ALL CERTIFICATES

    @GetMapping
    public ResponseEntity<?> getAllCertificates() {

        try {

            List<CertificateEntity> certificates =
                    service.getAllCertificates();

            return ResponseEntity.ok(certificates);

        } catch (Exception e) {

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching certificates: " + e.getMessage());
        }
    }


    // GET - SEARCH CERTIFICATE BY ID

    @GetMapping("/{id}")
    public ResponseEntity<?> getCertificateById(
            @PathVariable Long id) {

        try {

            CertificateEntity certificate =
                    service.getCertificateById(id);

            return ResponseEntity.ok(certificate);

        } catch (RuntimeException e) {

            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (Exception e) {

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching certificate: " + e.getMessage());
        }
    }


    // PUT - UPDATE CERTIFICATE

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCertificate(
            @PathVariable Long id,
            @RequestBody CertificateEntity certificate) {

        try {

            if (!isValid(certificate)) {

                return ResponseEntity.badRequest()
                        .body("Please provide all certificate details.");
            }

            CertificateEntity result =
                    service.updateCertificate(id, certificate);

            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {

            String message = e.getMessage();

            if (message != null &&
                    message.contains("already exists")) {

                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(message);
            }

            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(message);

        } catch (Exception e) {

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error updating certificate: " + e.getMessage());
        }
    }


    // DELETE - REMOVE CERTIFICATE

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCertificate(
            @PathVariable Long id) {

        try {

            service.deleteCertificate(id);

            return ResponseEntity.ok(
                    "Certificate deleted successfully.");

        } catch (RuntimeException e) {

            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (Exception e) {

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error deleting certificate: " + e.getMessage());
        }
    }

}
