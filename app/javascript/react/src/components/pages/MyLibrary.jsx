import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { GetLibrary } from "../../services/LibraryService";
import { Image } from "react-bootstrap";
import { Logout } from "../../services/CommonServices";
import { setCourseDetails, setSelectedVBID } from "../../redux";
import axios from "axios";
import { CONTENT_URL } from "../../services/APIService";

const MyLibrary = (props) => {
  const [books, setBooks] = useState([]);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setloading] = useState(false);
  const NAVIGATON_SOURCE = "/my-library";

  const fetchBooks = async () => {
    setloading(true);
    try {
      const response = await GetLibrary();
      if (response.status === 200) {
        setBooks(Array.isArray(response.data) ? response.data : []);
        setloading(false);
      }
    } catch (error) {
      if (error.response && error.response.status === 401) {
        Logout();
      }
    }
  };

  useEffect(() => {
    localStorage.setItem("sections_id", null);
    localStorage.setItem("scormUrl", null);
    localStorage.removeItem("contentUrl");
    localStorage.setItem("urlhref", null);
    localStorage.setItem("scoredata", "{}");
    localStorage.setItem("sectionsDataUpdated", null);
    localStorage.removeItem("scoredara");
    dispatch(setCourseDetails({}));
    fetchBooks();
  }, []);

  const OnCourseClick = async (id, vbid) => {
    dispatch(setSelectedVBID(vbid));
    if (vbid) {
      axios
        .request(`${CONTENT_URL}/${vbid}/content_with_progress`)
        .then((response) => {
          const data = response.data.package_json;
          const sections = response.data.sections;
          const userActivities = response.data?.book_progress?.user_activities;
          const currentSectionId = sections[0].id; //check whether this is correct for selected toc
          let sectionOffsetMap = {};
          let sectionScrollPositionMap = {};
          let sectionCompletedTimeMap = {};
          if (Array.isArray(userActivities)) {
            userActivities.forEach((activity) => {
              if (
                activity.extra_activities &&
                (activity.extra_activities.offset !== undefined ||
                  activity.extra_activities.offset !== null)
              ) {
                sectionOffsetMap[activity.section_id] =
                  activity.extra_activities.offset;
              }

              if (
                activity.extra_activities &&
                (activity.extra_activities.scrollPosition !== undefined ||
                  activity.extra_activities.scrollPosition !== null)
              ) {
                sectionScrollPositionMap[activity.section_id] =
                  activity.extra_activities.scrollPosition;
              }
              if (
                activity.extra_activities &&
                (activity.extra_activities.completedTime !== undefined ||
                  activity.extra_activities.completedTime !== null)
              ) {
                sectionCompletedTimeMap[activity.section_id] =
                  activity.extra_activities.completedTime;
              }
            });
          }

          const courseData = {
            TOC: data.course_details.toc || [],
            TITLE: data.course_details.title || "",
            OID: data.oid || "",
            CID: data.cid || "",
            SECTIONS: sections || [],
            NAVIGATON_SOURCE: NAVIGATON_SOURCE || "",
            COURSE_TYPE: data.reader || "",
            CURRENT_FILE_PATH: data.course_details.toc[0]?.content || "",
            CURRENT_TYPE: data.course_details.toc[0]?.type || "",
            CURRENT_SECTION_ID: currentSectionId || "",
            SECTION_OFFSET: sectionOffsetMap || {},
            SECTION_SCROLL_POSITION: sectionScrollPositionMap || {},
            SECTION_COMPLETED_TIME: sectionCompletedTimeMap || {},
          };

          localStorage.setItem("sections_id", currentSectionId);
          dispatch(setCourseDetails(courseData));

          selectCourseReader(
            vbid,
            response.data.package_json.reader,
            data.cid,
            data.oid,
            data.course_details.toc[0]?.type,
            currentSectionId
          );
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

  const selectCourseReader = (
    vbid,
    courseReader,
    courseCid,
    courseOid,
    type,
    currentSectionId
  ) => {
    if (courseReader && courseCid && courseOid && type) {
      if (
        courseReader === "course" ||
        courseReader === "html" ||
        courseReader === "video"
      ) {
        navigate(
          `/course-content/${vbid}/${courseCid}/${courseOid}/${type}`,
          {}
        );
      } else if (courseReader === "scorm") {
        navigate(
          `/scorm-content/${vbid}/${courseCid}/${courseOid}/${type}`,
          {}
        );
      } else if (courseReader === "xapi") {
        navigate(`/xapi-content/${vbid}/${courseCid}/${courseOid}/${type}`);
      }
    }
  };

  return (
    <div className="page-container">
      {loading ? (
        <div>
          <h1>My Library</h1>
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
        </div>
      ) : (
        <div className="my-library">
          <h1> My Library</h1>
          <div className="row d-flex align-content-end flex-wrap mylibrary-wrapper">
            {books?.length === 0 ? (
              <h3 className="empty-library-message">
                Your library is currently empty. Browse and add courses to get
                started!
              </h3>
            ) : (
              books?.map((book) => (
                <a
                  key={book.id}
                  className="mylibrary-card"
                  onClick={() => OnCourseClick(book.id, book.vbid)}
                  data-bs-toggle="tooltip"
                  data-bs-placement="left"
                  title={book.vbid}
                  data-bs-delay="50"
                >
                  <Image
                    src={`https://covers-dev.vitalbook.com/vbid/${book.vbid}/width/120?style=preview`}
                    alt={`${book.title} cover`}
                  />
                  <div className="free-tag">
                    <p>Free</p>
                  </div>

                  <div className="course-body">
                    <div>
                      <h3>{book.title}</h3>
                      <p className="description">{book.description}</p>
                    </div>
                    <div className="my-library-card-body">
                      <div className="mb-3">
                        <p className="mb-2">
                          Progress :{" "}
                          {book.progress_percentage > 100
                            ? 100
                            : book.progress_percentage}
                          %
                        </p>
                        <div className="progress">
                          <div
                            className="progress-bar"
                            style={{ width: `${book.progress_percentage}%` }}
                          ></div>
                        </div>
                      </div>

                      <div className="d-flex flex-column card-activity mb-3">
                        <div className="d-flex flex-col justify-content-between">
                          <span>Module Completed:</span>
                          <strong>{book.module_complete}</strong>
                        </div>
                      </div>

                      <div className="d-flex justify-content-between">
                        <div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                            className="btn-view-details vst-button-variant-outline vst-button-pill vst-button-size-large"
                            style={{ marginRight: "8px" }}
                          >
                            Details
                          </button>
                        </div>
                        <div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              OnCourseClick(book.id, book.vbid);
                            }}
                            className="btn-resume vst-button-pill vst-button-size-large"
                          >
                            {book.progress_percentage === 0
                              ? "Start Course"
                              : book.progress_percentage === 100
                              ? "Completed"
                              : "Resume"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </a>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyLibrary;
