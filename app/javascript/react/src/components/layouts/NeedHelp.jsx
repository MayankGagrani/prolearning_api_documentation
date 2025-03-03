import React from "react";
import HelpIcon from "../../assests/images/icons/question_circle.svg";
import ShopCart from "../../assests/images/banner/shop-cart.svg";
import ArrowIcon from "../../assests/images/icons/arrow-white.svg";

const NeedHelp = () => {
  return (
    <>
      <div className="need-help">
        <h1>Need Help?</h1>
        <div className="row">
          <div className="col   mt-4 mb-4">
            <div className="need-help-card">
              <div>
                <img src={HelpIcon} alt="need help" />
              </div>
              <div className="mt-1">
                <h5>Help Service</h5>
                <p>
                  Whether you have questions, need troubleshooting help, or want
                  to explore detailed guides, our support site has everything
                  you need. Access FAQs, step-by-step tutorials, and
                  personalized assistance to make the most of our platform.
                  We're here to help!
                </p>
                <button className="btn-resume vst-button-pill vst-button-size-large">Visit Support</button>
              </div>
            </div>
          </div>

          <div className="col mt-4 mb-4">
            <div className="shop-card">
              <div
                className="shop-card-header"
                style={{
                  textAlign: "left",
                  marginBottom: "16px",
                  fontSize: "20px",
                  fontWeight: "700",
                  color: "#ffffff",
                }}
              >
                <h5
                  style={{
                    color: "#fff",
                    float: "left",
                  }}
                >
                  Discover More Learning Resources
                </h5>
              </div>
              <div className="shop-card-content">
                <div className="shop-card-image">
                  <img src={ShopCart} alt="shop cart" />
                </div>
                <div className="shop-card-details">
                  <p>
                    Explore a curated selection of professional learning
                    resources designed to help you advance in your career. Find
                    tools, guides, and materials to grow your expertise.
                  </p>
                  <button className="shop-button" style={{ float: "right" }}>
                    <img
                      src={ArrowIcon}
                      alt="arrow icon"
                      style={{
                        width: "16px",
                        height: "16px",
                      }}
                    />
                    Visit Store
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default NeedHelp;
