import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { BOOK_URL } from "../../services/APIService";
import { useDispatch } from "react-redux";
import { setCourseDetails, setSelectedVBID } from "../../redux";
import { CONTENT_URL } from "../../services/APIService";
import { Logout } from "../../services/CommonServices";

const MyProgress = (props) => {
  const [books, setBooks] = useState([]);
  const [loading, setloading] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const NAVIGATON_SOURCE = "/home";

  useEffect(() => {
    dispatch(setCourseDetails({}));
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      let config = {
        method: "get",
        url: BOOK_URL,
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      };
      const response = await axios.request(config);
      if (response.status === 200) {
        setBooks(response.data);
        setTimeout(() => {
          setloading(false);
        }, 1000);
      }
    } catch (error) {
      if (error.response && error.response.status === 401) {
        Logout();
        setloading(false);
      } else {
        setloading(false);
        console.error("There was an error fetching the books!", error);
      }
    }
  };

  const OnCourseClick = async (id, vbid) => {
    dispatch(setSelectedVBID(vbid));
    if (vbid) {
      axios
        .request(`${CONTENT_URL}/${vbid}/content_with_progress`)
        .then((response) => {
          const data = response.data.package_json;
          const sections = response.data.sections;
          const userActivities = response.data?.book_progress?.user_activities;
          const currentSectionId = sections[0].id;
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
    <div>
      {loading ? (
        <div
          id="staticloader"
          className="vst-dot-loader vst-dot-loader-option-3dot  vst-dot-loader-size-large "
          style={{ height: "30vh" }}
        >
          <div></div>
          <div></div>
          <div></div>
          <div></div>
          <div></div>
        </div>
      ) : (
        <>
          {books.length === 0 ? (
            <>
            </>
          ) : (
            <div className="my-progress row d-flex  mb-4 mt-4 ">
              <h1>Recent Activity</h1>
              <div className="row d-flex  mb-4 mt-4 ">
                {books.map((book) => (
                  <div key={book.id} className="col my-progress-card">
                    <div>
                      <h3 className="">{book.title}</h3>
                      <p>{book.description}</p>
                    </div>

                    <div className="mb-4">
                      <span className="mb-2">
                        Progress :{" "}
                        {book.progress_percentage > 100
                          ? 100
                          : book.progress_percentage}
                        %
                      </span>
                      <div className="progress">
                        <div
                          className="progress-bar"
                          style={{ width: `${book.progress_percentage}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between">
                      <div>
                        <button className="btn-view-details">
                          View Details
                        </button>
                      </div>
                      <div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent triggering the onClick from the parent
                            OnCourseClick(book.id, book.vbid);
                          }}
                          className="btn-resume"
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
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MyProgress;
