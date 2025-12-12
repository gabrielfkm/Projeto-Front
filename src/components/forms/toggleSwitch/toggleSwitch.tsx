import React, { useState } from "react";
import styles from "./toggleSwitch.module.scss";

interface ItoggleSwitch {
  text: string;
  onClick: (value: boolean) => void;
}

export default function ToggleSwitch(props: ItoggleSwitch) {
  const [isChecked, setIsChecked] = useState(false);

  const handleToggle = () => {
    setIsChecked((prevChecked) => !prevChecked);
    props.onClick(isChecked);
  };

  return (
    <div className={styles.toggleContainer} onClick={handleToggle}>
      <div className={`${styles.toggleButton} ${isChecked && styles.checked}`}>
        <div className={styles.toggleCircle}></div>
      </div>
      <p>{props.text}</p>
    </div>
  );
}
