
package com.example.demo.Service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.DAO.CertificateDAO;
import com.example.demo.Model.CertificateEntity;

@Service
public class CertificateService {

    @Autowired
    CertificateDAO dao;


    // INSERT CERTIFICATE

    public CertificateEntity addCertificate(
            CertificateEntity certificate) {

        return dao.addCertificate(certificate);
    }


    // GET ALL CERTIFICATES

    public List<CertificateEntity> getAllCertificates() {

        return dao.getAllCertificates();
    }


    // GET CERTIFICATE BY ID

    public CertificateEntity getCertificateById(Long id) {

        return dao.getCertificateById(id);
    }


    // UPDATE CERTIFICATE

    public CertificateEntity updateCertificate(
            Long id, CertificateEntity certificate) {

        return dao.updateCertificate(id, certificate);
    }


    // DELETE CERTIFICATE

    public void deleteCertificate(Long id) {

        dao.deleteCertificate(id);
    }

}
