import React, { useEffect, useState } from "react";
import axios from "axios";
import { CONTENT_URL } from "../../services/APIService";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setCourseDetails } from "../../redux";
import { Logout } from "../../services/CommonServices";
const CoursePlayer = () => {
    const { vbid } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [courseReader, setCourseReader] = useState();
    const [courseToc, setCourseToc] = useState([]);
    const [courseCid, setCourseCid] = useState();
    const [courseOid, setCourseOid] = useState();
    const [type, setType] = useState();

    useEffect(() => {
        if (vbid) {
            axios.request(`${CONTENT_URL}/${vbid}/content`)
                .then((response) => {
                    const data = response.data.package_json;
                    const sections = response.data.sections;
                    const firstSectionId = sections[0].id;

                    const courseData = {
                        TOC: data.course_details.toc,
                        OID: data.oid,
                        SECTION_ID: firstSectionId,
                        CID: data.cid,
                        FILE_PATH: data.course_details.toc[0]?.content,
                        TYPE: data.course_details.toc[0]?.type,
                        SECTIONS: sections,
                        COURSE_TYPE: data.reader,
                    }
                    dispatch(setCourseDetails(courseData));
                    setCourseCid(data.cid);
                    setCourseOid(data.oid);
                    setType(data.course_details.toc[0]?.type);
                    setCourseReader(response.data.package_json.reader);
                    setCourseToc(response.data.package_json.course_details.toc);
                })
                .catch((error) => {
                    if (error.response?.status === 401) {
                        Logout();
                    } else {
                        console.error("Error fetching content:", error.response.data);
                    }
                });
        }
    }, [vbid]);

    useEffect(() => {
        if (courseReader && courseCid && courseOid && type) {
            if (
                courseReader === "course" ||
                courseReader === "html" ||
                courseReader === "video"
            ) {
                navigate(`/course-content/${vbid}/${courseCid}/${courseOid}/${type}`, {});
            } else if (courseReader === "scorm") {
                navigate(`/scorm-content/${vbid}/${courseCid}/${courseOid}/${type}`, {});
            }
        }
    }, [courseReader, courseCid, courseOid, type]);


    return (
        <div>
            <h1>Course Player</h1>
        </div>
    );
};

export default CoursePlayer;
