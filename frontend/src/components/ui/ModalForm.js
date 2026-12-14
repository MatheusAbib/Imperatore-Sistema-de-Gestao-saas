import React, { useContext, useLayoutEffect, useRef, useState } from 'react';
import { ModalContext } from './Modal';

export default function ModalForm({ onSubmit, children }) {
    const modal = useContext(ModalContext);
    const ref = useRef(null);
    const [valid, setValid] = useState(false);
    const validate = () => {
        const form = ref.current;
        if (!form) return false;
        const result = form.checkValidity() && Array.from(form.querySelectorAll('input[required]')).every(input => input.type === 'checkbox' || input.value.trim());
        setValid(result);
        return result;
    };
    useLayoutEffect(() => { validate(); });
    return <ModalContext.Provider value={{ ...modal, formValid: valid }}><form ref={ref} className="imp-modal-form" data-valid={valid} onChange={validate} onSubmit={event => {
        event.preventDefault();
        if (!validate() || modal.busy) return;
        modal.run(() => onSubmit(event));
    }}>{children}</form></ModalContext.Provider>;
}
