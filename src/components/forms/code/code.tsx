import styles from "./code.module.scss";
import React, { useRef, KeyboardEvent, useState } from "react";

interface ICode {
  code: string;
  onChange: (newCode: string, isValid: boolean) => void;
}

export default function Code(props: ICode) {
  const [code1, setCode1] = useState("");
  const [code2, setCode2] = useState("");
  const [code3, setCode3] = useState("");
  const [code4, setCode4] = useState("");
  const [code5, setCode5] = useState("");
  const [code6, setCode6] = useState("");

  const [isValidInput1, setIsValidInput1] = useState<boolean | null>(null);
  const [isValidInput2, setIsValidInput2] = useState<boolean | null>(null);
  const [isValidInput3, setIsValidInput3] = useState<boolean | null>(null);
  const [isValidInput4, setIsValidInput4] = useState<boolean | null>(null);
  const [isValidInput5, setIsValidInput5] = useState<boolean | null>(null);
  const [isValidInput6, setIsValidInput6] = useState<boolean | null>(null);

  const handleKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
    beforeInputRef: React.RefObject<HTMLInputElement> | null,
    nextInputRef: React.RefObject<HTMLInputElement> | null
  ) => {
    if (event.key === "Enter" && nextInputRef?.current) {
      event.preventDefault();
      nextInputRef.current.focus();
    } else if (event.key === "ArrowRight" && nextInputRef?.current) {
      event.preventDefault();
      nextInputRef.current.focus();
    } else if (event.key === "ArrowLeft" && beforeInputRef?.current) {
      event.preventDefault();
      beforeInputRef.current.focus();
    }
  };

  const isValidCode = (value: string, position: number): boolean => {
    let array: (boolean | null)[] = [
      isValidInput1,
      isValidInput2,
      isValidInput3,
      isValidInput4,
      isValidInput5,
      isValidInput6,
    ];

    array[position - 1] = !isNaN(parseInt(value));
    if (
      array[0] &&
      array[1] &&
      array[2] &&
      array[3] &&
      array[4] &&
      array[5]
    ) {
      return true;
    } else {
      return false;
    }
  };

  const getCode = (value: string, position: number): string => {
    let array = [code1, code2, code3, code4, code5, code6];

    array[position - 1] = value;
    let code = "";
    for (let i = 0; i < array.length; i++) {
      code += array[i];
    }
    return code;
  };

  const onChange = (
    value: string,
    valuePosition: number,
    nextInputRef: React.RefObject<HTMLInputElement> | null
  ) => {
    if (!isNaN(parseInt(value)) && nextInputRef?.current) {
      nextInputRef.current.focus();
    }

    if (valuePosition == 1) {
      setIsValidInput1(!isNaN(parseInt(value)));
      setCode1(value);
    }
    if (valuePosition == 2) {
      setIsValidInput2(!isNaN(parseInt(value)));
      setCode2(value);
    }
    if (valuePosition == 3) {
      setIsValidInput3(!isNaN(parseInt(value)));
      setCode3(value);
    }
    if (valuePosition == 4) {
      setIsValidInput4(!isNaN(parseInt(value)));
      setCode4(value);
    }
    if (valuePosition == 5) {
      setIsValidInput5(!isNaN(parseInt(value)));
      setCode5(value);
    }
    if (valuePosition == 6) {
      setIsValidInput6(!isNaN(parseInt(value)));
      setCode6(value);
    }

    props.onChange(
      getCode(value, valuePosition),
      isValidCode(value, valuePosition)
    );
  };

  const input1Ref = useRef<HTMLInputElement>(null);
  const input2Ref = useRef<HTMLInputElement>(null);
  const input3Ref = useRef<HTMLInputElement>(null);
  const input4Ref = useRef<HTMLInputElement>(null);
  const input5Ref = useRef<HTMLInputElement>(null);
  const input6Ref = useRef<HTMLInputElement>(null);

  return (
    <div className={styles.codeContainer}>
      <input
        className={`${isValidInput1 === true && styles.validInput} ${
          isValidInput1 === false && styles.invalidInput
        }`}
        type="text"
        maxLength={1}
        pattern="[0-9]"
        ref={input1Ref}
        onKeyDown={(e) => handleKeyDown(e, input6Ref, input2Ref)}
        onChange={(e) => onChange(e.target.value, 1, input2Ref)}
      />
      <input
        className={`${isValidInput2 === true && styles.validInput} ${
          isValidInput2 === false && styles.invalidInput
        }`}
        type="text"
        maxLength={1}
        pattern="[0-9]"
        ref={input2Ref}
        onKeyDown={(e) => handleKeyDown(e, input1Ref, input3Ref)}
        onChange={(e) => onChange(e.target.value, 2, input3Ref)}
      />
      <input
        className={`${isValidInput3 === true && styles.validInput} ${
          isValidInput3 === false && styles.invalidInput
        }`}
        type="text"
        maxLength={1}
        pattern="[0-9]"
        ref={input3Ref}
        onKeyDown={(e) => handleKeyDown(e, input2Ref, input4Ref)}
        onChange={(e) => onChange(e.target.value, 3, input4Ref)}
      />
      <input
        className={`${isValidInput4 === true && styles.validInput} ${
          isValidInput4 === false && styles.invalidInput
        }`}
        type="text"
        maxLength={1}
        pattern="[0-9]"
        ref={input4Ref}
        onKeyDown={(e) => handleKeyDown(e, input3Ref, input5Ref)}
        onChange={(e) => onChange(e.target.value, 4, input5Ref)}
      />
      <input
        className={`${isValidInput5 === true && styles.validInput} ${
          isValidInput5 === false && styles.invalidInput
        }`}
        type="text"
        maxLength={1}
        pattern="[0-9]"
        ref={input5Ref}
        onKeyDown={(e) => handleKeyDown(e, input4Ref, input6Ref)}
        onChange={(e) => onChange(e.target.value, 5, input6Ref)}
      />
      <input
        className={`${isValidInput6 === true && styles.validInput} ${
          isValidInput6 === false && styles.invalidInput
        }`}
        type="text"
        maxLength={1}
        pattern="[0-9]"
        ref={input6Ref}
        onKeyDown={(e) => handleKeyDown(e, input5Ref, input1Ref)}
        onChange={(e) => onChange(e.target.value, 6, null)}
      />
    </div>
  );
}
