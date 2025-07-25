import { useEffect } from "react";

const DynamicStyles = () => {
  useEffect(() => {
    // Function to apply dynamic styles based on class names
    const applyDynamicStyles = () => {
      const elements = document.querySelectorAll("[class*='c-']");

      elements.forEach((el) => {
        const classList = Array.from(el.classList);

        classList.forEach((cls) => {
          if (cls.startsWith("c-opacity-[")) {
            const opacityValue = cls.match(/c-opacity-\[(.*?)\]/)?.[1];
            if (opacityValue) el.style.opacity = opacityValue;
          }

          if (cls.startsWith("c-fs-[")) {
            const fontSizeValue = cls.match(/c-fs-\[(.*?)\]/)?.[1];
            if (fontSizeValue) el.style.fontSize = fontSizeValue;
          }

          if (cls.startsWith("c-bg-[")) {
            const bgColor = cls.match(/c-bg-\[(.*?)\]/)?.[1];
            if (bgColor) el.style.backgroundColor = bgColor;
          }

          // Text color
          if (cls.startsWith("c-color-[")) {
            const color = cls.match(/c-color-\[(.*?)\]/)?.[1];
            if (color) el.style.color = color;
          }

          // Border radius
          if (cls.startsWith("c-rounded-[")) {
            const borderRadius = cls.match(/c-rounded-\[(.*?)\]/)?.[1];
            if (borderRadius) el.style.borderRadius = borderRadius;
          }

          // Font weight
          if (cls.startsWith("c-fw-[")) {
            const fontWeight = cls.match(/c-fw-\[(.*?)\]/)?.[1];
            if (fontWeight) el.style.fontWeight = fontWeight;
          }

          // Add more property checks as needed
        });
      });
    };

    applyDynamicStyles();
  }, []); // Empty array means this effect runs only once, globally
};

export default DynamicStyles;
