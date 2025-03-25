import React from "react";
import { render, screen } from "@testing-library/react";
import VideoPlayer from "../components/coursePlayer/VideoPlayer";

describe.skip("VideoPlayer Component", () => {
    const mockVideoUrl = "http://example.com/sample-video.mp4";

    it("renders the video player component", () => {
        render(<VideoPlayer videoUrl={mockVideoUrl} />);
        
        const videoElement = screen.getByTestId("video-player");
        expect(videoElement).toBeInTheDocument();
    });

    it("prevents skipping forward beyond lastTime", () => {
        render(<VideoPlayer videoUrl={mockVideoUrl} />);

        const videoElement = screen.getByTestId("video-player");
        Object.defineProperty(videoElement, "currentTime", { value: 10, writable: true });
        videoElement.dispatchEvent(new Event("timeupdate"));
        expect(videoElement.currentTime).toBe(0);
    });
});
