import React from 'react';

interface IFrameSlideProps {
  html: string;
}

const IFrameSlide: React.FC<IFrameSlideProps> = ({ html }) => {
  return (
    <iframe
      srcDoc={html}
      title="Slide Preview"
      className="border-0 shadow-inner w-full h-full"
      style={{
        backgroundColor: "white",
        transition: "transform 0.2s ease-out",
      }}
      sandbox="allow-scripts allow-same-origin"
      loading="eager"
    />
  );
};

export default IFrameSlide; 