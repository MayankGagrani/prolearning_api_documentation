import React, { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import { Outlet } from 'react-router-dom';
import CourseToc from './CourseToc';
import { CONTENT_URL } from '../../services/APIService';
import axios from 'axios';
import { Logout } from '../../services/CommonServices';
import backButton from '../../assests/images/small_left.svg';
import { useSelector } from 'react-redux';

const CoursePlayer = () => {
    const { vbid } = useParams();
    const iframeRef = useRef(null);
    const [iframeSrc, setIframeSrc] = useState();
    const navigate = useNavigate();
    const courseTitle = useSelector(state => state.course.COURSE_DETAILS.TITLE);

    useEffect(() => {
        // loadContent(1,"CID_001","OID_0000001","text.html","html");
    }, [vbid]);

    const loadContent = (contentId, cid, oid, file_path, updatedType) => {
        const url = `${CONTENT_URL}/${oid}/${cid}/protected/${file_path}`;
        axios.request(url)
            .then((response) => {
                if (response.status === 200) {
                    const iframe = document.getElementById("content-iframe-course");
                    if (updatedType === "html") {
                        const blob = new Blob([response.data], { type: "text/html" });
                        const htmlIframeSrc = URL.createObjectURL(blob);
                        iframe.src = htmlIframeSrc;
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
            <div id="component-container">
                <div className="content-frame">

                    <div id="content">
                        <CourseToc loadContent={loadContent} />
                        <iframe
                            ref={iframeRef}
                            id="content-iframe-course"
                            src={iframeSrc}
                            style={{ width: "100%", height: "100%" }}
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

                    </div>
                </div>
            </div>
        </>
    )
}

export default CoursePlayer
