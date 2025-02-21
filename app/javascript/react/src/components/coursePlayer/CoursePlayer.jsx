import React, { useRef, useState } from 'react'
import { useNavigate} from 'react-router-dom';
import CourseToc from './CourseToc';
import { CONTENT_URL } from '../../services/APIService';
import axios from 'axios';
import { Logout } from '../../services/CommonServices';
import backButton from '../../assests/images/small_left.svg';
import { useSelector } from 'react-redux';
import VideoPlayer from './VideoPlayer';

const CoursePlayer = () => {
    const iframeRef = useRef(null);
    const navigate = useNavigate();
    const courseTitle = useSelector(state => state.course.COURSE_DETAILS.TITLE);
    const tocLength = useSelector((state) => state.course.COURSE_DETAILS?.TOC?.length || 0);
    const [videoUrl, setVideoUrl] = useState(null);

    const loadContent = (contentId, cid, oid, file_path, updatedType) => {
        const url = `${CONTENT_URL}/${oid}/${cid}/protected/${file_path}`;

        if (updatedType === "video") {
            setVideoUrl(url);
        }

        else {
            axios.request(url)
                .then((response) => {
                    if (response.status === 200) {
                        const iframe = document.getElementById("content-iframe-course");
                        const responseUrl = response.config.url;
                        if (updatedType === "html") {
                            iframe.src = responseUrl;
                        }
                        else if (updatedType === "scorm") {
                            iframe.src = responseUrl;                                                  
                        } 
                    }
                })
                .catch((error) => {
                    if (error.response?.status === 401) {
                        Logout();
                    } else {
                        console.error("Error fetching content:", error.response?.data);
                    }
                })
        }
    }

    const onBackClick = () => {
        navigate("/my-library");
    }

    return (
        <>
            <div className="back-button-nav">
                <button className="back-button" onClick={onBackClick}>
                    <img src={backButton} alt="Back" className="back-icon" />
                    Back
                </button>
                <h1 className="course-title">{courseTitle}</h1>
            </div>
            <div id={tocLength > 1 ? "component-container" : ""}>
                <div className={tocLength > 1 ? "content-frame" : ""}>                 
                    <div id={tocLength > 1 ? "content" : "single-content"}>

                        <div className={tocLength > 1 ? "" : "hidden-toc"}>
                            <CourseToc loadContent={loadContent} setVideoUrl={setVideoUrl} />
                        </div>

                        {videoUrl ? (
                            <VideoPlayer videoUrl={videoUrl} />
                        ) : (
                            <iframe
                                ref={iframeRef}
                                id="content-iframe-course"
                                style={{ width: "100%", height: "100%" }}
                            />
                        )}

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

                    </div>
                </div>
            </div>
        </>
    )
}

export default CoursePlayer
