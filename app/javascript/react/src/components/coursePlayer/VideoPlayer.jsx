import React, { useEffect, useRef } from "react";
import axios from "axios";
import { USER_ACTIVITY_URL } from "../../services/APIService";
import { useDispatch, useSelector } from "react-redux";
import { updateCourseDetails } from "../../redux";

const VideoPlayer = (props) => {
  const videoRef = useRef(null);
  const currentSectionId = useSelector(
    (state) => state.course.COURSE_DETAILS?.CURRENT_SECTION_ID
  );

  const currentTocType = useSelector(
    (state) => state.course.COURSE_DETAILS?.CURRENT_TYPE
  );

  const sectionOffsetMapData = useSelector(
    (state) => state.course.COURSE_DETAILS?.SECTION_OFFSET
  );

  const sectionCompletedTimeData = useSelector(
    (state) => state.course.COURSE_DETAILS?.SECTION_COMPLETED_TIME
  );
  const courseDetails = useSelector((state) => state.course.COURSE_DETAILS);

  const currentSectionIdRef = useRef(currentSectionId);
  const currentTocTypeRef = useRef(currentTocType);
  const dispatch = useDispatch();

  useEffect(() => {
    currentSectionIdRef.current = currentSectionId;
    currentTocTypeRef.current = currentTocType;
  }, [currentSectionId, currentTocType]);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.src = props.videoUrl;
      video.load();
    }
  }, [props.videoUrl]);

  useEffect(() => {
    let timeCompleted =
      sectionCompletedTimeData[currentSectionIdRef.current] || 0;
    let offset = sectionOffsetMapData[currentSectionIdRef.current] || 62.55;
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = timeCompleted;
    let lastTime = video.currentTime;
    let lastTarckedTime = video.currentTime;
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
    const handleTimeUpdate = () => {
      const duration = Math.floor(video.duration);
      let currentTime = Math.floor(video.currentTime);
      if (currentTime > lastTime + 1) {
        currentTime = lastTime;
        video.currentTime = currentTime;
      } else {
        if(currentTime >lastTime) {
          lastTime = currentTime;
        }       
      }

      if (
        currentTime > 0 &&
        currentTime % 10 === 0 &&
        currentTime !== lastTarckedTime
      ) {
        const progressPercentage = (currentTime / duration) * 100;
        const updated_offset =
          circumference - (progressPercentage / 100) * circumference;
        if (updated_offset < 62.55 && offset > updated_offset) {
          circle.style.strokeDashoffset = updated_offset;
          offset = updated_offset;
          updateProgress(currentTime, progressPercentage, updated_offset);
        }
        lastTarckedTime = currentTime;
      }
    };

    const handleVideoEnd = () => {
      circle.style.transition = "none";
      if (statusIcon) {
        statusIcon.classList.remove("completed");
        statusIcon.classList.add("Progress");
        circleWrapper.classList.remove("circle-container");
        circleWrapper.classList.add("completed");
      }
      updateProgress(video.duration, 100, 0);
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("ended", handleVideoEnd);
    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("ended", handleVideoEnd);
    };
  }, [props.videoUrl]);

  const updateProgress = (currentTime, progressPercentage, offset) => {
    dispatch(
      updateCourseDetails({
        SECTION_OFFSET: {
          ...courseDetails.SECTION_OFFSET,
          [currentSectionIdRef.current]: offset,
        },
        SECTION_COMPLETED_TIME: {
          ...courseDetails.SECTION_COMPLETED_TIME,
          [currentSectionIdRef.current]: currentTime,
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
          completedTime: currentTime,
          offset: offset,
        },
      },
    };
    axios.post(USER_ACTIVITY_URL, data);
  };

  return (
    <div className="video-container">
      <video
        ref={videoRef}
        controls
        playsInline
        controlsList="nodownload"
        disablePictureInPicture
        data-testid="video-player"
      >
        <source src={props.videoUrl} type="video/mp4" />
      </video>
    </div>
  );
};

export default VideoPlayer;
