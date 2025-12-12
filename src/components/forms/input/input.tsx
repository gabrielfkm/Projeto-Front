import { IconProp } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./input.module.scss";
import { useState, KeyboardEvent } from "react";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";

interface Iinput {
  placeholder: string;
  icon?: IconProp;
  type: string;
  isValid: boolean;
  invalidText?: string;
  onChange: (value: string) => void;
  onEnter?: ()=> void;
  value: string;
}

export default function Input(props: Iinput) {
  const [eyePassword, setEyePassword] = useState(true);
  const [type, setType] = useState(props.type);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      focusNextInput(event.target as HTMLInputElement);

      if(props.onEnter){
        props.onEnter();
      }
    }
  };

  const focusNextInput = (currentInput: HTMLInputElement) => {
    // Encontrar todos os elementos com tabIndex maior que -1
    const focusableElements = document.querySelectorAll(
      "[tabIndex]:not([tabIndex='-1'])"
    );

    // Converter a NodeList para uma matriz
    const elementsArray = Array.from(focusableElements) as HTMLElement[];

    // Obter o índice do elemento atual
    const currentIndex = elementsArray.indexOf(currentInput);

    // Se o elemento atual estiver na matriz e houver um próximo elemento, definir o foco
    if (currentIndex !== -1 && currentIndex < elementsArray.length - 1) {
      elementsArray[currentIndex + 1].focus();
    }
  };

  const passwordAction = () => {
    setEyePassword(!eyePassword);
    if (eyePassword) {
      setType("text");
    } else {
      setType(props.type);
    }
  };

  return (
    <>
      <div
        className={`${styles.inputContainer} ${
          !props.isValid && styles.inputInvalid
        }`}
      >
        {props.icon && (
          <FontAwesomeIcon className={styles.iconActive} icon={props.icon} />
        )}
        <input
          tabIndex={0}
          value={props.value}
          onChange={(e) => {
            props.onChange(e.target.value);
          }}
          onKeyDown={handleKeyDown}
          className={props.icon && styles.inputIconActive}
          type={type}
          placeholder={props.placeholder}
        />
        {props.type == "password" && (
          <FontAwesomeIcon
            onClick={passwordAction}
            className={`${styles.iconActive} ${styles.iconPassword}`}
            icon={!eyePassword ? faEye : faEyeSlash}
          />
        )}
      </div>
      {!props.isValid && (
        <p className={styles.invalidInput}>
          {props.invalidText ?? "Campo inválido!"}
        </p>
      )}
    </>
  );
}
