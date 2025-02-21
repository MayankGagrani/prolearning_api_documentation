import React, { use, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { CONTENT_URL } from '../../services/APIService';
import axios from 'axios';
import { Logout } from '../../services/CommonServices';
import backButton from '../../assests/images/small_left.svg';
import { useNavigate } from 'react-router-dom';

const ScormPlayer = () => {

    const oid = useSelector((state) => state.course.COURSE_DETAILS?.OID);
    const cid = useSelector((state) => state.course.COURSE_DETAILS?.CID);
    const currentFilePath = useSelector((state) => state.course.COURSE_DETAILS?.CURRENT_FILE_PATH);
    const courseTitle = useSelector(state => state.course.COURSE_DETAILS.TITLE);
    const navigate = useNavigate();

    useEffect(() => {
        if (oid && cid && currentFilePath) {
            const url = `${CONTENT_URL}/${oid}/${cid}/protected/${currentFilePath}`;
            axios.request(url)
                .then((response) => {
                    if (response.status === 200) {
                        const iframe = document.getElementById("content-frame-scorm");
                        const responseUrl = response.config.url;
                        iframe.src = responseUrl;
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

    }, [oid, cid, currentFilePath])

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
            <div className="scorm-container">
                <div className="iframe-wrapper">
                    <iframe
                        id="content-frame-scorm"
                    />
                </div>
            </div>
        </>
    );

}

export default ScormPlayer
