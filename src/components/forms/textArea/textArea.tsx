import { useState } from "react";
import styles from "./textArea.module.scss";

interface ItextArea {
  placeholder: string;
  isValid: boolean;
  invalidText?: string;
  onChange: (value: string) => void;
  value: string;
}

export default function TextArea(props: ItextArea) {
  const [value, setValue] = useState(props.value);

  return (
    <>
      <div
        className={`${styles.inputContainer} ${
          !props.isValid && styles.inputInvalid
        }`}
      >
        <textarea
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            props.onChange(e.target.value);
          }}
          placeholder={props.placeholder}
        ></textarea>
      </div>
      {!props.isValid && (
        <p className={styles.invalidInput}>
          {props.invalidText ?? "Campo inválido!"}
        </p>
      )}
    </>
  );
}
