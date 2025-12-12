/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import styles from "./slideImages.module.scss";
import AddImageIcon from "@/assets/icons/add_image_icon.svg";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronLeft,
  faChevronRight,
  faCircle as faCircle2,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { faCircle } from "@fortawesome/free-regular-svg-icons";

interface IslideImages {
  images: File[];
  onRemove: (position: number) => void;
  isValid: boolean;
  invalidText?: string;
}

export default function SlideImages(props: IslideImages) {
  const [position, setPosition] = useState(0);
  const length = props.images.length;
  const image = props.images[position];

  return (
    <>
      <div
        className={`${styles.slideImagesContainer} ${
          !props.isValid && styles.slideInvalid
        }`}
      >
        {position < length && (
          <div
            onClick={() => props.onRemove(position)}
            className={styles.remove}
          >
            <FontAwesomeIcon icon={faTrashCan} />
          </div>
        )}
        <div className={styles.images}>
          {position == length ? (
            <label htmlFor="add-image">
              <div className={styles.addImage}>
                <AddImageIcon />
              </div>
            </label>
          ) : (
            <img src={URL.createObjectURL(image)} alt="Imagem da chamada" />
          )}
        </div>
        <div className={styles.sets}>
          {length > 0 && position > 0 ? (
            <FontAwesomeIcon
              onClick={() => {
                setPosition(position - 1);
              }}
              icon={faChevronLeft}
            />
          ) : (
            <div></div>
          )}
          {length > 0 && position < length ? (
            <FontAwesomeIcon
              onClick={() => {
                setPosition(position + 1);
              }}
              icon={faChevronRight}
            />
          ) : (
            <div></div>
          )}
        </div>
        <div className={styles.navigation}>
          {props.images.map((img, index) => {
            if (index == position) {
              return (
                <FontAwesomeIcon
                  className={styles.navigationActive}
                  key={index}
                  icon={faCircle2}
                />
              );
            } else {
              return (
                <FontAwesomeIcon
                  onClick={() => {
                    setPosition(index);
                  }}
                  key={index}
                  icon={faCircle}
                />
              );
            }
          })}
          {length == position ? (
            <FontAwesomeIcon
              className={styles.navigationActive}
              icon={faCircle2}
            />
          ) : (
            <FontAwesomeIcon
              onClick={() => {
                setPosition(length);
              }}
              icon={faCircle}
            />
          )}
        </div>
      </div>
      {!props.isValid && (
        <p className={styles.invalidInput}>
          {props.invalidText ?? "Campo inválido!"}
        </p>
      )}
    </>
  );
}
