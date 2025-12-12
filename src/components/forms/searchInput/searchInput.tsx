import { IconProp } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./searchInput.module.scss";
import { useState } from "react";

interface IsearchInput {
  placeholder: string;
  searchPage?: number;
  icon?: IconProp;
  onChange: (value: string) => void;
  value: string;
}

export default function SearchInput(props: IsearchInput) {
  const [value, setValue] = useState(props.value);

  return (
    <>
      <div
        className={`${styles.inputContainer} ${
          props.searchPage == 1 && styles.pageHomeNew
        } ${props.searchPage == 2 && styles.pageCompleted}`}
      >
        {props.icon && (
          <FontAwesomeIcon className={styles.iconActive} icon={props.icon} />
        )}
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            props.onChange(e.target.value);
          }}
          className={props.icon && styles.inputIconActive}
          placeholder={props.placeholder}
        />
      </div>
    </>
  );
}
