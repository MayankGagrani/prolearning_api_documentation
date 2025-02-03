import React from "react";
import MyCertificateImage from "../../assests/images/banner/certificateBannerImg.svg";

const MyCertificate = () => {
  const CertificateImage = {
    backgroundImage: `url(${MyCertificateImage})`,
  };
  return (
    <div className="certificate-image" style={CertificateImage}>
      <div className="certificate-button">
        <div className="view-certificate">
          <h2>
            My Earned <br /> Certificates
          </h2>
          <button>View Certificates</button>
        </div>
      </div>
    </div>
  );
};

export default MyCertificate;
