import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { updateCourseDetails } from "../../redux";

import backButton from "../../assests/images/icons/burger-list-menu.svg";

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

  useEffect(() => {
    props.loadContent(
      currentSectionId,
      cid,
      oid,
      currentFilePath,
      currentTocType
    );
  }, []);

  const handleSidebarClick = (e) => {
    dispatch(
      updateCourseDetails({
        CURRENT_TYPE: e.target.getAttribute("type"),
        CURRENT_SECTION_ID: e.target.id,
        CURRENT_FILE_PATH: e.target.getAttribute("data-filepath"),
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
      e.target.getAttribute("data-filepath"),
      e.target.getAttribute("type")
    );
  };
  console.log("props", props);
  console.log("tocData", tocData);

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
          <ul>
            {tocData?.map((item, index) => {
              const section = sectionData?.find(
                (sectionItem) => sectionItem.toc_id === item.id
              );
              if (["html", "scorm", "video","pdf","xapi"].includes(item.type)) {
                // const contentUrlPath = `/course-content/${vbid}/${cid}/${oid}/${item.type}`;
                const filePathUrl = item.content;
                const contentType = item.type;
                const isActive =
                  String(section?.id) === String(currentSectionId)
                    ? "active"
                    : "disabled";

                return (
                  <li className="itemList" key={item.id}>
                    <a
                      // href={contentUrlPath}
                      data-filepath={filePathUrl}
                      className={isActive}
                      type={contentType}
                      id={section?.id}
                      onClick={(e) => handleSidebarClick(e)}
                    >
                      {item.name}
                    </a>
                  </li>
                );
              }
            })}
          </ul>
        </div>
      </div>
    </>
  );
};

export default CourseToc;
