import React, { useState, useEffect, useContext } from "react";

import * as Yup from "yup";
import { Formik, FieldArray, Field } from "formik";
import { toast } from "react-toastify";

import { Tooltip } from "@material-ui/core";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";

import { i18n } from "../../translate/i18n";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import { SelectLanguage } from "../SelectLanguage";
import { TagsContainer } from "../TagsContainer";
import { PhoneNumberInput } from "../PhoneNumberInput";
import useSettings from "../../hooks/useSettings";
import ReDialog, { ReButton } from "../TransferTicketModalCustom/ReDialog";
import { initialsOf } from "../../helpers/reF2CHelpers";

const ContactSchema = Yup.object()
  .shape({
    name: Yup.string()
      .min(2, "Too Short!")
      .max(50, "Too Long!")
      .required("Required"),
    number: Yup.string().min(8, "Too Short!").max(50, "Too Long!"),
    email: Yup.string().email("Invalid email"),
    birthdayDay: Yup.number()
      .transform((value, original) => (original === "" ? null : value))
      .nullable()
      .min(1)
      .max(31),
    birthdayMonth: Yup.number()
      .transform((value, original) => (original === "" ? null : value))
      .nullable()
      .min(1)
      .max(12)
  })
  .test(
    "birthday",
    i18n.t("contactModal.validation.invalidBirthday"),
    values => {
      if (!values) return true;
      const { birthdayDay, birthdayMonth } = values;
      if (!birthdayDay && !birthdayMonth) return true;
      if (!birthdayDay || !birthdayMonth) return false;
      const date = new Date(2000, birthdayMonth - 1, birthdayDay);
      return (
        date.getMonth() === birthdayMonth - 1 && date.getDate() === birthdayDay
      );
    }
  );

const ContactModal = ({ open, onClose, contactId, initialValues, onSave }) => {
  const { user } = useContext(AuthContext) || {};
  const isMetaMode = user?.company?.whatsappMode === "meta";
  const { getSetting } = useSettings();

  const initialState = {
    name: "",
    nickname: "",
    number: "",
    email: "",
    birthdayDay: "",
    birthdayMonth: "",
    language: localStorage.getItem("language") || "",
    disableBot: false
  };

  const [contact, setContact] = useState(initialState);
  const [showTags, setShowTags] = useState(false);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    let active = true;
    getSetting("tagsMode")
      .then(res => {
        if (active) setShowTags(["contact", "both"].includes(res));
      })
      .catch(() => {});

    const fetchContact = async () => {
      if (initialValues) {
        if (active)
          setContact(prevState => {
            return { ...prevState, ...initialValues };
          });
      }

      if (!contactId) return;

      try {
        const { data } = await api.get(`/contacts/${contactId}`);
        if (active) setContact(data);
      } catch (err) {
        if (active) toastError(err);
      }
    };

    fetchContact();
    return () => {
      active = false;
    };
  }, [contactId, open, initialValues]);

  useEffect(() => {
    if (open) setShowMore(!!contactId);
  }, [open, contactId]);

  const handleClose = () => {
    onClose();
    setContact(initialState);
  };

  const handleSaveContact = async values => {
    try {
      if (contactId) {
        await api.put(`/contacts/${contactId}`, values);
        handleClose();
      } else {
        const { data } = await api.post("/contacts", values);
        if (onSave) {
          onSave(data);
        }
        handleClose();
      }
      toast.success(i18n.t("contactModal.success"));
    } catch (err) {
      toastError(err);
    }
  };

  const fieldError = (touched, errors, key) =>
    touched[key] && errors[key] ? (
      <span className="re-err">{errors[key]}</span>
    ) : null;

  return (
    <Formik
      initialValues={contact}
      enableReinitialize={true}
      validationSchema={ContactSchema}
      onSubmit={(values, actions) => {
        setTimeout(() => {
          handleSaveContact(values);
          actions.setSubmitting(false);
        }, 400);
      }}
    >
      {({ values, errors, touched, isSubmitting, handleSubmit }) => (
        <ReDialog
          open={!!open}
          onClose={handleClose}
          closeDisabled={isSubmitting}
          title={
            contactId
              ? `${i18n.t("contactModal.title.edit")}`
              : i18n.t("reF2C.contact.titleAdd")
          }
          lead={contactId ? undefined : i18n.t("reF2C.contact.lead")}
          onSubmit={handleSubmit}
          footer={
            <>
              <button
                type="button"
                className="r-btn ghost"
                onClick={handleClose}
                disabled={isSubmitting}
              >
                {i18n.t("contactModal.buttons.cancel")}
              </button>
              <ReButton
                type="submit"
                loading={isSubmitting}
                className="r-btn pri"
              >
                {contactId
                  ? `${i18n.t("contactModal.buttons.okEdit")}`
                  : i18n.t("reF2C.contact.save")}
              </ReButton>
            </>
          }
        >
          <div className="r-f" style={{ gap: 16 }}>
            <span className="r-av l re-av-brand">
              {values.name?.trim() ? initialsOf(values.name) : "?"}
            </span>
            <label className="r-field r-sp">
              {i18n.t("reF2C.contact.name")}
              <Field
                name="name"
                className={`r-in${touched.name && errors.name ? " err" : ""}`}
                placeholder={i18n.t("reF2C.contact.namePlaceholder")}
                autoFocus
              />
              {fieldError(touched, errors, "name")}
            </label>
          </div>

          <div
            className="r-f"
            style={{ gap: 14, flexWrap: "wrap", alignItems: "flex-start" }}
          >
            <div className="r-field" style={{ flex: "1 1 200px" }}>
              {i18n.t("reF2C.contact.whatsapp")}
              <Field
                as={PhoneNumberInput}
                name="number"
                error={touched.number && Boolean(errors.number)}
                variant="outlined"
                margin="dense"
              />
              {touched.number && errors.number ? (
                <span className="re-err">{errors.number}</span>
              ) : (
                <span className="r-hint">
                  {isMetaMode
                    ? i18n.t("reF2C.contact.hintOfficial")
                    : i18n.t("reF2C.contact.hintEmpty")}
                </span>
              )}
            </div>
            <label className="r-field" style={{ flex: "1 1 200px" }}>
              {i18n.t("reF2C.contact.email")}
              <Field
                name="email"
                type="email"
                className={`r-in${touched.email && errors.email ? " err" : ""}`}
                placeholder={i18n.t("reF2C.contact.optional")}
              />
              {fieldError(touched, errors, "email")}
            </label>
          </div>

          <label className="r-field">
            {i18n.t("reF2C.contact.company")}
            <Tooltip title={i18n.t("reF2C.contact.companyDisabled")} arrow>
              <span className="re-tip block">
                <input
                  className="r-in"
                  disabled
                  placeholder={i18n.t("reF2C.contact.optional")}
                />
              </span>
            </Tooltip>
          </label>

          {showTags && (
            <div className="r-field">
              {i18n.t("reF2C.contact.tags")}
              {contactId ? (
                <TagsContainer contact={contact} />
              ) : (
                <span className="r-hint">
                  {i18n.t("reF2C.contact.tagsAfterSave")}
                </span>
              )}
            </div>
          )}

          <div className="r-f">
            <span className="r-sp">
              <span
                style={{ display: "block", fontSize: 13.5, fontWeight: 500 }}
              >
                {i18n.t("reF2C.contact.campaigns")}
              </span>
              <span className="r-hint">
                {i18n.t("reF2C.contact.campaignsHint")}
              </span>
            </span>
            <Tooltip title={i18n.t("reF2C.contact.campaignsDisabled")} arrow>
              <span className="re-tip">
                <button
                  type="button"
                  className="r-sw"
                  role="switch"
                  aria-checked="false"
                  aria-disabled="true"
                  aria-label={i18n.t("reF2C.contact.campaigns")}
                  onClick={event => event.preventDefault()}
                />
              </span>
            </Tooltip>
          </div>

          <button
            type="button"
            className="r-link"
            style={{
              border: 0,
              background: "none",
              padding: 0,
              alignSelf: "flex-start",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 13.5
            }}
            aria-expanded={showMore}
            onClick={() => setShowMore(!showMore)}
          >
            {showMore ? (
              <ChevronUp size={16} strokeWidth={1.75} />
            ) : (
              <ChevronDown size={16} strokeWidth={1.75} />
            )}
            {showMore
              ? i18n.t("reF2C.contact.lessDetails")
              : i18n.t("reF2C.contact.moreDetails")}
          </button>

          {showMore && (
            <>
              <div className="r-f" style={{ gap: 14, flexWrap: "wrap" }}>
                <label className="r-field" style={{ flex: "1 1 160px" }}>
                  {i18n.t("contactModal.form.nickname")}
                  <Field name="nickname" className="r-in" />
                </label>
                <label className="r-field" style={{ flex: "0 1 90px" }}>
                  {i18n.t("contactModal.form.birthdayDay")}
                  <Field
                    name="birthdayDay"
                    type="number"
                    min={1}
                    max={31}
                    className="r-in"
                  />
                </label>
                <label className="r-field" style={{ flex: "0 1 90px" }}>
                  {i18n.t("contactModal.form.birthdayMonth")}
                  <Field
                    name="birthdayMonth"
                    type="number"
                    min={1}
                    max={12}
                    className="r-in"
                  />
                </label>
              </div>
              {(errors.birthdayDay && touched.birthdayDay) ||
              (errors.birthdayMonth && touched.birthdayMonth) ? (
                <span className="re-err">
                  {i18n.t("contactModal.validation.invalidBirthday")}
                </span>
              ) : null}

              <Field
                as={SelectLanguage}
                name="language"
                fullWidth
                margin="dense"
                variant="outlined"
              ></Field>

              <div className="r-f">
                <span className="r-sp" style={{ fontSize: 13.5 }}>
                  {i18n.t("contactModal.form.disableBot")}
                </span>
                <button
                  type="button"
                  className={`r-sw${values.disableBot ? " on" : ""}`}
                  role="switch"
                  aria-checked={!!values.disableBot}
                  aria-label={i18n.t("contactModal.form.disableBot")}
                  onClick={() =>
                    setContact({
                      ...values,
                      disableBot: !values.disableBot
                    })
                  }
                />
              </div>

              {contactId && (
                <div className="r-field">
                  {i18n.t("contactModal.form.extraInfo")}
                  <FieldArray name="extraInfo">
                    {({ push, remove }) => (
                      <>
                        {values.extraInfo &&
                          values.extraInfo.length > 0 &&
                          values.extraInfo.map((info, index) => (
                            <div
                              className="r-f"
                              style={{ gap: 8 }}
                              key={`${index}-info`}
                            >
                              <Field
                                name={`extraInfo[${index}].name`}
                                className="r-in"
                                placeholder={i18n.t(
                                  "contactModal.form.extraName"
                                )}
                                aria-label={i18n.t(
                                  "contactModal.form.extraName"
                                )}
                              />
                              <Field
                                name={`extraInfo[${index}].value`}
                                className="r-in"
                                placeholder={i18n.t(
                                  "contactModal.form.extraValue"
                                )}
                                aria-label={i18n.t(
                                  "contactModal.form.extraValue"
                                )}
                              />
                              <button
                                type="button"
                                className="r-ib"
                                onClick={() => remove(index)}
                                aria-label={i18n.t("reF2C.common.cancel")}
                              >
                                <Trash2 size={16} strokeWidth={1.75} />
                              </button>
                            </div>
                          ))}
                        <button
                          type="button"
                          className="r-btn sm"
                          style={{ alignSelf: "flex-start" }}
                          onClick={() => push({ name: "", value: "" })}
                        >
                          <Plus size={16} strokeWidth={1.75} />
                          {i18n.t("contactModal.buttons.addExtraInfo")}
                        </button>
                      </>
                    )}
                  </FieldArray>
                </div>
              )}
            </>
          )}
        </ReDialog>
      )}
    </Formik>
  );
};

export default ContactModal;
