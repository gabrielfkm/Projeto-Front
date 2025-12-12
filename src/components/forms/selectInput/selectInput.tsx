import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./selectInput.module.scss";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import React, { useEffect, useRef, useState } from "react";
import Input from "../input/input";

interface IselectInput {
  defaltText: string;
  isValid: boolean;
  values: string[];
  selectedValue: string;
  onChange: (value: string) => void;

  inputDefaltText: string;
  inputValue: string;
  isValidInput: boolean;
  inputOnChange: (value: string) => void;
}

export default function SelectInput(props: IselectInput) {
  const selectRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  const [selectedNewOption, setSelectedNewOption] = useState(false);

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
    <>
      <div
        ref={selectRef}
        className={`${styles.selectContainer} ${
          !props.isValid && styles.selectInvalid
        }`}
      >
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
                onClick={() =>{
                    onClick(text);
                    if(index == props.values.length - 1){
                        setSelectedNewOption(true)
                    }else{
                        setSelectedNewOption(false)
                    }
                }}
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
        <div
          className={styles.selectButton}
          onClick={() => {
            setIsOpen(!isOpen);
          }}
        >
          {props.selectedValue != "" ? props.selectedValue : props.defaltText}
          <FontAwesomeIcon icon={faChevronDown} />
        </div>
      </div>
      {selectedNewOption && (
        <Input
          placeholder={props.inputDefaltText}
          type="string"
          isValid={props.isValidInput}
          value={props.inputValue}
          onChange={props.inputOnChange}
        />
      )}
      {!props.isValid && (
        <p className={styles.invalidSelect}>Selecione uma opção!</p>
      )}
    </>
  );
}
