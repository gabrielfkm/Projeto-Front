import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./select.module.scss";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import React, { useEffect, useRef, useState } from "react";

interface Iselect {
  defaltText: string;
  isValid: boolean;
  values: string[];
  selectedValue: string;
  onChange: (value: string) => void;

  disable?: boolean;
}

export default function Select(props: Iselect) {
  const selectRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  const onClick = (value: string) => {
    props.onChange(value);
    setIsOpen(false);
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (
      selectRef.current &&
      !(selectRef.current as any).contains(event.target)
    ) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  return (
    <div className={styles.select}>
      <div
        ref={selectRef}
        className={`${styles.selectContainer} ${
          !props.isValid && styles.selectInvalid
        }`}
      >
        <div
          className={`${styles.selectButton} ${
            props.disable === true && styles.selectButtonDisable
          }`}
          onClick={() => {
            if (props.disable !== true) {
              setIsOpen(!isOpen);
            }
          }}
        >
          {props.selectedValue != "" ? props.selectedValue : props.defaltText}
          <FontAwesomeIcon icon={faChevronDown} />
        </div>
        <div
          className={`${styles.selectOptions} ${
            !isOpen && styles.selectClosed
          }`}
        >
          <div className={`${styles.selectOption} ${styles.disable}`}>
            {props.defaltText}
          </div>
          {props.values.map((text, index) => {
            return (
              <div
                onClick={() => onClick(text)}
                key={index}
                className={`${styles.selectOption} ${
                  index == props.values.length - 1 && styles.optionEnd
                }`}
              >
                {text}
              </div>
            );
          })}
        </div>
      </div>
      {!props.isValid && (
        <p className={styles.invalidSelect}>Selecione uma opção!</p>
      )}
    </div>
  );
}
