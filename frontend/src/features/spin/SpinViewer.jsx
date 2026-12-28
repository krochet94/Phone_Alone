import React, { useEffect, useRef, useState } from "react";
import { Modal } from "react-bootstrap";
import Loader from "../../components/layouts/Loader";
import { FRAMES, framePosition, spinUrl, wrapFrame } from "./spin";
import { useMarkTried } from "../../lib/tried";
import "./spin.css";

const STEP_PX = 24; // drag distance per frame

// Turns a phone through 12 frames: drag sideways or use the arrow keys.
// The strip downloads only when the dialog opens.
const Spinner = ({ product }) => {
  const url = spinUrl(product._id);
  const [status, setStatus] = useState("loading");
  const [frame, setFrame] = useState(0);
  const drag = useRef(null);
  useMarkTried("spin");

  useEffect(() => {
    const img = new Image();
    img.onload = () => setStatus("ready");
    img.onerror = () => setStatus("error");
    img.src = url;
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [url]);

  if (status === "loading") return <Loader />;
  if (status === "error") return <p role="alert">The 360° view could not be loaded.</p>;

  const turn = (by) => setFrame((f) => wrapFrame(f + by));
  const keys = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
  const onKeyDown = (e) => {
    if (e.key in keys) turn(keys[e.key]);
    else if (e.key === "Home") setFrame(0);
    else return;
    e.preventDefault();
  };
  const onPointerDown = (e) => {
    drag.current = { x: e.clientX, frame };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    setFrame(wrapFrame(drag.current.frame + Math.round((e.clientX - drag.current.x) / STEP_PX)));
  };
  const stop = () => {
    drag.current = null;
  };
  const degrees = Math.round((frame * 360) / FRAMES);

  return (
    <>
      <div
        className="spin-stage"
        style={{ backgroundImage: `url(${url})`, backgroundPosition: framePosition(frame) }}
        role="slider"
        tabIndex={0}
        aria-label={`Turn ${product.name}`}
        aria-valuemin={0}
        aria-valuemax={360 - 360 / FRAMES}
        aria-valuenow={degrees}
        aria-valuetext={`${degrees} degrees`}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stop}
        onPointerCancel={stop}
      />
      <div className="spin-controls">
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => turn(-1)} aria-label="Turn left">
          ‹
        </button>
        <span className="small text-muted">Drag the phone or use the arrow keys</span>
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => turn(1)} aria-label="Turn right">
          ›
        </button>
      </div>
    </>
  );
};

const SpinViewer = ({ product }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn-light btn-sm spin-open" onClick={() => setOpen(true)}>
        360° view
      </button>
      <Modal show={open} onHide={() => setOpen(false)} centered aria-labelledby="spin_title">
        <Modal.Header closeButton>
          <Modal.Title as="h2" className="h5" id="spin_title">{product.name} in 360°</Modal.Title>
        </Modal.Header>
        <Modal.Body>{open && <Spinner product={product} />}</Modal.Body>
      </Modal>
    </>
  );
};

export default SpinViewer;
