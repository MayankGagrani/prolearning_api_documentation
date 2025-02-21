import React, { useEffect, useRef, useState } from 'react'

const VideoPlayer = (props) => {
    const videoRef = useRef(null);
    const [lastTime, setLastTime] = useState(0);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
        const handleTimeUpdate = () => {
            if (video.currentTime > lastTime + 1) {
                video.currentTime = lastTime;
            } else {
                setLastTime(video.currentTime);
            }
        };
        video.addEventListener('timeupdate', handleTimeUpdate);
        return () => {
            video.removeEventListener('timeupdate', handleTimeUpdate);
        };
    }, [lastTime]);

    useEffect(() => {
        const video = videoRef.current;
        if (video) {
            video.src = props.videoUrl;
            video.load();
            setLastTime(0);
        }
    }, [props.videoUrl]);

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
}

export default VideoPlayer
