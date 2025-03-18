import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { updateCourseDetails } from "../../redux";

import backButton from "../../assests/images/icons/burger-list-menu.svg";
import StatusIcon from "../../assests/images/icons/StatusIcon.svg";

const CourseToc = (props) => {
  const { vbid } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const tocData = useSelector((state) => state.course.COURSE_DETAILS?.TOC);
  const oid = useSelector((state) => state.course.COURSE_DETAILS?.OID);
  const cid = useSelector((state) => state.course.COURSE_DETAILS?.CID);
  const sectionData = useSelector(
    (state) => state.course.COURSE_DETAILS?.SECTIONS
  );
  const currentFilePath = useSelector(
    (state) => state.course.COURSE_DETAILS?.CURRENT_FILE_PATH
  );
  const currentSectionId = useSelector(
    (state) => state.course.COURSE_DETAILS?.CURRENT_SECTION_ID
  );
  const currentTocType = useSelector(
    (state) => state.course.COURSE_DETAILS?.CURRENT_TYPE
  );

  const sectionOffsetMapData = useSelector(
    (state) => state.course.COURSE_DETAILS?.SECTION_OFFSET
  );

  const [expandedSections, setExpandedSections] = useState({});

  useEffect(() => {
    const firstItem = tocData[0];
    if (firstItem.content === null) {
      let filePath = firstItem.content ? firstItem.content : currentFilePath;
      if (
        !firstItem.content &&
        firstItem.subsections &&
        firstItem.subsections.length > 0
      ) {
        const firstSubsection = firstItem.subsections[0];
        filePath = firstSubsection.content
          ? firstSubsection.content
          : currentFilePath;
      }
      const firstSection = sectionData?.find(
        (sectionItem) => sectionItem.toc_id === firstItem.id
      );

      dispatch(
        updateCourseDetails({
          CURRENT_TYPE: firstItem.type,
          CURRENT_SECTION_ID: firstSection?.id,
          CURRENT_FILE_PATH: filePath,
        })
      );

      if (firstItem.type !== "video") {
        props.setVideoUrl(null);
      }
      toggleSubsections(firstSection.toc_id);

      navigate(`/course-content/${vbid}/${cid}/${oid}/${firstItem.type}`);

      props.loadContent(firstSection?.id, cid, oid, filePath, firstItem.type);
    } else {
      props.loadContent(
        currentSectionId,
        cid,
        oid,
        currentFilePath,
        currentTocType
      );
    }
  }, [tocData]);

  const handleSidebarClick = (e, item) => {
    let filePath = item.content === null ? currentFilePath : item.content;

    if (item.content === null) {
      if (item.subsections && item.subsections.length > 0) {
        const firstSubsection = item.subsections[0];
        filePath = firstSubsection.content
          ? firstSubsection.content
          : currentFilePath;

        dispatch(
          updateCourseDetails({
            CURRENT_TYPE: firstSubsection.type || item.type, // Take the type from the subsection, if available
            CURRENT_SECTION_ID: e.target.id,
            CURRENT_FILE_PATH: filePath, // Use the filePath from the first subsection
          })
        );

        props.loadContent(
          e.target.id,
          cid,
          oid,
          filePath,
          firstSubsection.type || item.type
        );
        toggleSubsections(item.id);
      }
    } else {
      dispatch(
        updateCourseDetails({
          CURRENT_TYPE: e.target.getAttribute("type"),
          CURRENT_SECTION_ID: e.target.id,
          CURRENT_FILE_PATH: e.target.getAttribute("data-filepath"),
        })
      );
      props.loadContent(
        e.target.id,
        cid,
        oid,
        filePath,
        e.target.getAttribute("type")
      );
    }
    if (e.target.getAttribute("type") !== "video") {
      props.setVideoUrl(null);
    }
    navigate(
      `/course-content/${vbid}/${cid}/${oid}/${e.target.getAttribute("type")}`
    );
  };

  const handleSubsection = (e) => {
    dispatch(
      updateCourseDetails({
        CURRENT_TYPE: e.target.getAttribute("type"),
        CURRENT_SECTION_ID: e.target.id,
        CURRENT_FILE_PATH: e.target.getAttribute("data-filepath-2"),
      })
    );

    if (e.target.getAttribute("type") !== "video") {
      props.setVideoUrl(null);
    }

    navigate(
      `/course-content/${vbid}/${cid}/${oid}/${e.target.getAttribute("type")}`
    );
    props.loadContent(
      e.target.id,
      cid,
      oid,
      e.target.getAttribute("data-filepath-2"),
      e.target.getAttribute("type")
    );
  };
  console.log("props", props);
  console.log("tocData", tocData);

  const toggleSubsections = (sectionId) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  useEffect(() => {
    const checkCircles = () => {
      const circles = document.querySelectorAll(".circle");
      if (circles.length > 0) {
        let defaultOffset = 62.55;
        tocData.forEach((item) => {
          const section = sectionData.find(
            (sectionItem) => sectionItem.toc_id === item.id
          );
          const offset =
            sectionOffsetMapData[section.id] !== undefined
              ? sectionOffsetMapData[section.id]
              : defaultOffset;
          const circle = document.getElementById(
            `circle-progress-${section.id}`
          );
          const statusIcon = document.getElementById(`image-${section.id}`);
          const circleWrapper = document.getElementById(
            `circle-container-${section.id}`
          );

          if (offset === 0) {
            circle.style.transition = "none";
            if (statusIcon) {
              statusIcon.classList.remove("completed");
              statusIcon.classList.add("Progress");
              circleWrapper.classList.remove("circle-container");
              circleWrapper.classList.add("completed");
            }
          } else {
            if (circle) {
              circle.style.strokeDashoffset = offset;
            }
          }
        });
      }
    };
    checkCircles();
  }, []);

  return (
    <>
      <div
        className={
          props.tocLength <= 1
            ? "d-none "
            : props.sideBarToggle === true
            ? "toggle-btn-shadow"
            : "toggle-btn"
        }
      >
        <button className="sideBar-toggle" onClick={props.onSidebarToggle}>
          <img
            src={backButton}
            alt="Back"
            className="sideBar-toggle-icon-active"
          />
        </button>
      </div>
      <div
        id="nav"
        className={
          props.sideBarToggle === true || props.tocLength <= 1
            ? "hidden-toc"
            : "nav-wrapper"
        }
      >
        <div id="sidebar">
          <div>
            {tocData?.map((item) => {
              const section = sectionData?.find(
                (sectionItem) => sectionItem.toc_id === item.id
              );
              if (
                ["html", "scorm", "video", "pdf", "xapi"].includes(item.type)
              ) {
                const filePathUrl =
                  item.content === null ? item.content : currentFilePath;
                const contentType = item.type;
                const isActive =
                  String(section?.id) === String(currentSectionId) && "active";

                return (
                  <div className="itemList" key={item.id}>
                    <div className="toc-item">
                      <button
                        data-filepath={filePathUrl}
                        className={isActive}
                        type={contentType}
                        id={section?.id}
                        onClick={(e) => handleSidebarClick(e, item)}
                      >
                        {item.name}
                      </button>
                      <img
                        src={StatusIcon}
                        id={`image-${section?.id}`}
                        alt="Status Icon"
                        className="completed"
                      />

                      <div
                        className="circle-container"
                        id={`circle-container-${section?.id}`}
                      >
                        <svg className="circle" width="120" height="120">
                          <circle
                            className="circle-background"
                            cx="13"
                            cy="13"
                            r="10"
                          />
                          <circle
                            className="circle-progress"
                            id={`circle-progress-${section?.id}`}
                            cx="13"
                            cy="13"
                            r="10"
                          />
                        </svg>
                      </div>
                    </div>
                    {/* If content is null, render subsections */}
                    {item.content === null &&
                      item.subsections &&
                      item.subsections.length > 0 && (
                        <>
                          {expandedSections[item.id] && (
                            <div className="subsections">
                              {item.subsections.map((subsection) => {
                                const subsectionSection = sectionData?.find(
                                  (sectionItem) =>
                                    sectionItem.toc_id === subsection.id
                                );
                                const isSubsectionActive =
                                  String(subsectionSection?.id) ===
                                  String(currentSectionId)
                                    ? "active"
                                    : "";

                                return (
                                  <div key={subsection.id}>
                                    <button
                                      data-filepath-2={subsection.content}
                                      className={isSubsectionActive}
                                      type={subsection.type || contentType}
                                      id={subsectionSection?.id}
                                      onClick={(e) => handleSubsection(e)}
                                    >
                                      {subsection.name}
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </>
                      )}
                  </div>
                );
              }
            })}
          </div>
        </div>
      </div>
    </>
  );
};

export default CourseToc;
