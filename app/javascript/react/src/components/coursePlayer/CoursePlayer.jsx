import React, { useEffect, useRef, useState } from "react";
import CourseToc from "./CourseToc";
import { CONTENT_URL } from "../../services/APIService";
import axios from "axios";
import { Logout } from "../../services/CommonServices";
import { useDispatch, useSelector } from "react-redux";
import VideoPlayer from "./VideoPlayer";
import { USER_ACTIVITY_URL } from "../../services/APIService";
import BackNavigate from "./BackNavigate";
import { updateCourseDetails } from "../../redux";

const CoursePlayer = () => {
  const iframeRef = useRef(null);
  const [sideBarToggle, setSideBarToggle] = useState(false);
  const courseTitle = useSelector((state) => state.course.COURSE_DETAILS.TITLE);
  const tocLength = useSelector(
    (state) => state.course.COURSE_DETAILS?.TOC?.length || 0
  );
  const [videoUrl, setVideoUrl] = useState(null);
  const [loading, setLoading] = useState(false); // Loader state
  const dispatch = useDispatch();

  const courseDetails = useSelector((state) => state.course.COURSE_DETAILS);
  const sectionScrollPositionMapData = useSelector(
    (state) => state.course.COURSE_DETAILS?.SECTION_SCROLL_POSITION
  );

  const currentSectionId = useSelector(
    (state) => state.course.COURSE_DETAILS?.CURRENT_SECTION_ID
  );

  const currentTocType = useSelector(
    (state) => state.course.COURSE_DETAILS?.CURRENT_TYPE
  );

  const currentSectionIdRef = useRef(currentSectionId);
  const currentTocTypeRef = useRef(currentTocType);

  let lastMatchedPercentage = null;

  useEffect(() => {
    currentSectionIdRef.current = currentSectionId;
    currentTocTypeRef.current = currentTocType;
  }, [currentSectionId, currentTocType]);

  const loadContent = (sectionId, cid, oid, file_path, updatedType) => {
    const url = `${CONTENT_URL}/${oid}/${cid}/protected/${file_path}`;
    localStorage.setItem("type", updatedType);
    setLoading(true); // Start loader when content starts loading
    if (updatedType === "video") {
      setVideoUrl(url);
      setLoading(false); // Hide loader once video URL is set
    } else if (
      updatedType === "html" ||
      updatedType === "scorm" ||
      updatedType === "xapi"
    ) {
      axios
        .request(url)
        .then((response) => {
          // Hide loader once the response is received
          if (response.status === 200) {
            const iframe = document.getElementById("content-iframe-course");
            iframe.onload = null;
            const responseUrl = response.config.url;
            iframe.src = responseUrl;

            if (updatedType !== "scorm") {
              iframe.onload = function () {
                if (updatedType === "html") {
                  handleHtmlContent(iframe, sectionId);
                }
              };
            } else if (updatedType === "scorm") {
              handleScormContent(iframe, sectionId);
            }
          }
        })
        .catch((error) => {
          setLoading(false); // Hide loader if there's an error
          if (error.response?.status === 401) {
            Logout();
          } else {
            console.error("Error fetching content:", error.response?.data);
          }
        });
    }
  };

  const handleHtmlContent = (iframe, sectionId) => {
    setLoading(false);
    try {
      const iframeWindow = iframe.contentWindow;
      const iframeDocument = iframeWindow.document;
      const docHeight = iframeDocument.documentElement.scrollHeight;
      const iframeHeight = iframeWindow.innerHeight;
      const scrollableHeight = docHeight - iframeHeight;
      let progressPercentage = 0;
      let scrolltimeout;
      let scrollPosition = sectionScrollPositionMapData[sectionId] || 0;
      iframe.contentWindow.scrollTo(0, scrollPosition);

      const circle = document.getElementById(
        `circle-progress-${currentSectionIdRef.current}`
      );
      const statusIcon = document.getElementById(
        `image-${currentSectionIdRef.current}`
      );
      const circleWrapper = document.getElementById(
        `circle-container-${currentSectionIdRef.current}`
      );

      if (!circle) {
        console.error(
          `Circle with id 'circle-progress-${currentSectionIdRef.current}' not found.`
        );
        return;
      }

      const radius = circle.r.baseVal.value;
      const circumference = 2 * Math.PI * radius;

      if (scrollableHeight === 0) {
        circle.style.transition = "none";
        if (statusIcon) {
          statusIcon.classList.remove("completed");
          statusIcon.classList.add("Progress");
          circleWrapper.classList.remove("circle-container");
          circleWrapper.classList.add("completed");
        }
        UpdateHtmlProgress(100, 0, 0);
      }

      iframeWindow.addEventListener("scroll", () => {
        if (scrollPosition > iframeWindow.scrollY) return;
        clearTimeout(scrolltimeout);
        scrolltimeout = setTimeout(() => {
          scrollPosition = iframeWindow.scrollY;
          if (scrollableHeight > 0) {
            progressPercentage = (scrollPosition / scrollableHeight) * 100;
          }
          progressPercentage = Math.round(Math.min(progressPercentage, 100));
          if (
            ((progressPercentage % 10 === 0 ||
              progressPercentage - lastMatchedPercentage >= 10) &&
              progressPercentage !== lastMatchedPercentage) ||
            progressPercentage === 100
          ) {
            lastMatchedPercentage = progressPercentage;

            if (
              progressPercentage === 100 ||
              circle.style.strokeDashoffset === 0
            ) {
              circle.style.transition = "none"; // Stop animation for 100% progress
              if (statusIcon) {
                statusIcon.classList.remove("completed");
                statusIcon.classList.add("Progress");
                circleWrapper.classList.remove("circle-container");
                circleWrapper.classList.add("completed");
              }
            }
            const updated_offset =
              circumference - (progressPercentage / 100) * circumference;
            if (updated_offset < 62.55) {
              circle.style.strokeDashoffset = updated_offset;
              UpdateHtmlProgress(
                progressPercentage,
                updated_offset,
                scrollPosition
              );
            }
          }
        }, 1000);
      });
    } catch (error) {
      console.warn(
        "Cannot access iframe content (possibly cross-origin)",
        error
      );
    }
  };

  const UpdateHtmlProgress = (progressPercentage, offset, scrollPosition) => {
    dispatch(
      updateCourseDetails({
        SECTION_OFFSET: {
          ...courseDetails.SECTION_OFFSET,
          [currentSectionIdRef.current]: offset,
        },
        SECTION_SCROLL_POSITION: {
          ...courseDetails.SECTION_SCROLL_POSITION,
          [currentSectionIdRef.current]: scrollPosition,
        },
      })
    );

    const data = {
      content_type: currentTocTypeRef.current,
      section_id: currentSectionIdRef.current,
      activity_data: {
        progress_percentage: progressPercentage,
        score_value: progressPercentage,
        completion_state: progressPercentage > 96 ? "completed" : "incompleted",
        time_spent: 600,
        extra_data: {
          raw_score: progressPercentage,
          watched_percentage: progressPercentage,
          offset: offset,
          scrollPosition: scrollPosition,
        },
      },
    };
    if (progressPercentage) {
      axios
        .post(USER_ACTIVITY_URL, data)
        .then((response) => {
          // console.log("User activity updated successfully", response.data);
        })
        .catch((error) => {
          if (error.response?.status === 401) {
            Logout();
          } else {
            console.error("Error fetching content:", error.response?.data);
          }
        });
    }
  };
  function loadjquery(src, callback) {
    var script = document.createElement("script");
    script.src = src;
    script.onload = callback; // Call callback once jQuery is loaded
    script.onerror = function () {
      console.error("Error loading jQuery script.");
    };
    document.head.appendChild(script);
  }

  function loadScript(src) {
    var script = document.createElement("script");
    script.src = src;
    document.head.appendChild(script);
  }

  const handleScormContent = (iframe, currentSectionId) => {
    localStorage.setItem("sections_id", currentSectionId);
    localStorage.setItem("scormUrl", iframe.src);

    loadjquery("/javascript/jquery-3.2.1.min.js", function () {
      // jQuery is now available

      // Load courseScorm.js after jQuery is loaded
      setTimeout(function () {
        setLoading(false);
        loadScript("/javascript/courseScorm.js");
      }, 1000);
    });
  };

  const onSidebarToggle = () => {
    setSideBarToggle(!sideBarToggle);
  };

  return (
    <>
      <BackNavigate courseTitle={courseTitle} />
      <div className={tocLength >= 1 ? "component-container" : ""}>
        <div className={tocLength >= 1 ? "content-frame" : ""}>
          <div className="content">
            <CourseToc
              loadContent={loadContent}
              setVideoUrl={setVideoUrl}
              tocLength={tocLength}
              sideBarToggle={sideBarToggle}
              onSidebarToggle={onSidebarToggle}
            />

            <div
              className={
                tocLength <= 1
                  ? "single-content-wrapper"
                  : sideBarToggle
                  ? "content-wrapper-full"
                  : "content-wrapper"
              }
            >
              {loading && (
                <div
                  id="staticloader"
                  className="vst-dot-loader vst-dot-loader-option-3dot  vst-dot-loader-size-large "
                >
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                </div>
              )}

              {videoUrl ? (
                <VideoPlayer
                  videoUrl={videoUrl}
                  currentTocType={currentTocTypeRef.current}
                  currentSectionId={currentSectionIdRef.current}
                />
              ) : (
                <>
                  <iframe
                    ref={iframeRef}
                    id="content-iframe-course"
                    style={{
                      width: "100%",
                      height: "100%",
                    }}
                    src=""
                  />

                  <div
                    id="scormdebug"
                    style={{
                      width: "50%",
                      height: "50%",
                      position: "absolute",
                      display: "none",
                      top: "0",
                      left: "0",
                      overflowX: "scroll",
                      border: "1px solid black",
                    }}
                  >
                    DEBUG
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CoursePlayer;
