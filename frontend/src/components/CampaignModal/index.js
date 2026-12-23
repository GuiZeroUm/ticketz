import React, { useState, useEffect, useRef, useContext } from "react";

import * as Yup from "yup";
import { Formik, Form, Field } from "formik";
import { toast } from "react-toastify";
import { head } from "lodash";

import { makeStyles } from "@material-ui/core/styles";
import { green } from "@material-ui/core/colors";
import Button from "@material-ui/core/Button";
import IconButton from "@material-ui/core/IconButton";
import TextField from "@material-ui/core/TextField";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import CircularProgress from "@material-ui/core/CircularProgress";
import AttachFileIcon from "@material-ui/icons/AttachFile";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";

import { i18n } from "../../translate/i18n";
import moment from "moment";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import {
  Box,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Tabs
} from "@material-ui/core";
import { AuthContext } from "../../context/Auth/AuthContext";
import ConfirmationModal from "../ConfirmationModal";
import { isOfficialApiConnection } from "../../helpers/officialApiRestriction";
import OfficialCampaignFields from "./OfficialCampaignFields";
import ComposedCampaignFields from "./ComposedCampaignFields";
import { composedError, isCampaignEditable, isContentLocked } from "./approval";

const useStyles = makeStyles(theme => ({
  root: {
    display: "flex",
    flexWrap: "wrap"
  },

  textField: {
    marginRight: theme.spacing(1),
    flex: 1
  },

  extraAttr: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  },

  btnWrapper: {
    position: "relative"
  },

  buttonProgress: {
    color: green[500],
    position: "absolute",
    top: "50%",
    left: "50%",
    marginTop: -12,
    marginLeft: -12
  }
}));

const SEND_WINDOWS = [30, 60, 120, 180, 240, 360];

const CampaignSchema = Yup.object().shape({
  name: Yup.string()
    .min(2, "Too Short!")
    .max(50, "Too Long!")
    .required("Required")
});

const CampaignModal = ({
  open,
  onClose,
  campaignId,
  initialValues,
  onSave,
  resetPagination
}) => {
  const classes = useStyles();
  const isMounted = useRef(true);
  const { user } = useContext(AuthContext);
  const { companyId } = user;

  const initialState = {
    name: "",
    message1: "",
    message2: "",
    message3: "",
    message4: "",
    message5: "",
    confirmationMessage1: "",
    confirmationMessage2: "",
    confirmationMessage3: "",
    confirmationMessage4: "",
    confirmationMessage5: "",
    status: "INATIVA", // INATIVA, PROGRAMADA, EM_ANDAMENTO, CANCELADA, FINALIZADA,
    confirmation: false,
    scheduledAt: "",
    whatsappId: "",
    contactListId: "",
    templateName: "",
    templateLanguage: "",
    templateParams: [],
    composed: true,
    optOutButton: true,
    sendWindowMinutes: 180,
    companyId
  };

  const [campaign, setCampaign] = useState(initialState);
  const [whatsapps, setWhatsapps] = useState([]);
  const [contactLists, setContactLists] = useState([]);
  const [messageTab, setMessageTab] = useState(0);
  const [attachment, setAttachment] = useState(null);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [campaignEditable, setCampaignEditable] = useState(true);
  const [officialTemplate, setOfficialTemplate] = useState(null);
  // Campanha ja criada cujo envio da midia ou a submissao falhou: a nova
  // tentativa atualiza a mesma em vez de criar outra.
  const [draftId, setDraftId] = useState(null);
  const attachmentFile = useRef(null);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (isMounted.current) {
      if (initialValues) {
        setCampaign(prevState => {
          return { ...prevState, ...initialValues };
        });
      }

      api
        .get(`/contact-lists/list`, { params: { companyId } })
        .then(({ data }) => setContactLists(data));

      api
        .get(`/whatsapp`, { params: { companyId, session: 0 } })
        .then(({ data }) => setWhatsapps(data));

      if (!campaignId) return;

      api.get(`/campaigns/${campaignId}`).then(({ data }) => {
        setCampaign(prev => {
          let prevCampaignData = Object.assign({}, prev);

          Object.entries(data.campaign).forEach(([key, value]) => {
            if (key === "scheduledAt" && value !== "" && value !== null) {
              prevCampaignData[key] = moment(value).format("YYYY-MM-DDTHH:mm");
            } else {
              prevCampaignData[key] = value === null ? "" : value;
            }
          });

          return prevCampaignData;
        });
      });
    }
  }, [campaignId, open, initialValues, companyId]);

  useEffect(() => {
    setCampaignEditable(isCampaignEditable(campaign));
  }, [campaign]);

  const contentLocked = isContentLocked(campaign);

  const handleClose = () => {
    onClose();
    setCampaign(initialState);
    setAttachment(null);
    setDraftId(null);
    if (attachmentFile.current) attachmentFile.current.value = null;
  };

  const handleAttachmentFile = e => {
    const file = head(e.target.files);
    if (file) {
      setAttachment(file);
    }
  };

  const handleSaveCampaign = async values => {
    try {
      const dataValues = {};
      const savedId = campaignId || draftId;
      const official = isOfficialApiConnection(
        whatsapps.find(item => item.id === values.whatsappId)
      );
      Object.entries(values).forEach(([key, value]) => {
        // O motivo de parada e do sistema; o cabecalho vem do template.
        if (key === "haltReason" || key === "templateHeaderType") return;
        if (key === "scheduledAt" && value !== "" && value !== null) {
          // Com fuso: sem ele o servidor lia o horario no fuso dele, e quem
          // agendava de outro estado disparava na hora errada.
          dataValues[key] = moment(value).toISOString();
        } else {
          dataValues[key] = value === "" ? null : value;
        }
      });

      const composed = official && Boolean(values.composed);
      const submitting = composed && !contentLocked;

      if (submitting) {
        const invalid = composedError(values);
        if (invalid) {
          toastError(invalid);
          return;
        }
      }

      dataValues.composed = composed;

      if (official) {
        dataValues.confirmation = false;
      } else {
        dataValues.sendWindowMinutes = null;
        // Campanha Baileys nao carrega template.
        dataValues.templateName = null;
        dataValues.templateLanguage = null;
        dataValues.templateParams = null;
      }

      let id = savedId;
      let created = null;
      if (id) {
        await api.put(`/campaigns/${id}`, dataValues);
      } else {
        const { data } = await api.post("/campaigns", dataValues);
        created = data;
        id = data.id;
        setDraftId(id);
      }

      if (attachment != null) {
        const formData = new FormData();
        formData.append("file", attachment);
        await api.post(`/campaigns/${id}/media-upload`, formData);
      }

      if (submitting) {
        const { data } = await api.post(`/campaigns/${id}/submit`);
        // Decisao imediata (aprovada ou recusada) chega pelo aviso proprio.
        if (data.status === "EM_APROVACAO") {
          toast.info(i18n.t("campaigns.approval.submitted"));
        }
      } else {
        toast.success(i18n.t("campaigns.toasts.success"));
      }

      if (created && onSave) {
        onSave(created);
      }
      handleClose();
    } catch (err) {
      console.log(err);
      toastError(err);
    }
  };

  const deleteMedia = async () => {
    if (attachment) {
      setAttachment(null);
      attachmentFile.current.value = null;
    }

    if (campaign.mediaPath) {
      await api.delete(`/campaigns/${campaign.id}/media-upload`);
      setCampaign(prev => ({ ...prev, mediaPath: null, mediaName: null }));
      toast.success(i18n.t("campaigns.toasts.deleted"));
    }
  };

  const renderMessageField = identifier => {
    return (
      <Field
        as={TextField}
        id={identifier}
        name={identifier}
        spellCheck={true}
        fullWidth
        rows={5}
        label={i18n.t(`campaigns.dialog.form.${identifier}`)}
        placeholder={i18n.t("campaigns.dialog.form.messagePlaceholder")}
        multiline={true}
        variant="outlined"
        helperText="Utilize variáveis como {nome}, {numero}, {email} ou defina variáveis personalziadas."
        disabled={!campaignEditable && campaign.status !== "CANCELADA"}
      />
    );
  };

  const renderConfirmationMessageField = identifier => {
    return (
      <Field
        as={TextField}
        id={identifier}
        name={identifier}
        spellCheck={true}
        fullWidth
        rows={5}
        label={i18n.t(`campaigns.dialog.form.${identifier}`)}
        placeholder={i18n.t("campaigns.dialog.form.messagePlaceholder")}
        multiline={true}
        variant="outlined"
        disabled={!campaignEditable && campaign.status !== "CANCELADA"}
      />
    );
  };

  const cancelCampaign = async () => {
    try {
      await api.post(`/campaigns/${campaign.id}/cancel`);
      toast.success(i18n.t("campaigns.toasts.cancel"));
      setCampaign(prev => ({ ...prev, status: "CANCELADA" }));
      resetPagination();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const restartCampaign = async () => {
    try {
      await api.post(`/campaigns/${campaign.id}/restart`);
      toast.success(i18n.t("campaigns.toasts.restart"));
      setCampaign(prev => ({ ...prev, status: "EM_ANDAMENTO" }));
      resetPagination();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className={classes.root}>
      <ConfirmationModal
        title={i18n.t("campaigns.confirmationModal.deleteTitle")}
        open={confirmationOpen}
        onClose={() => setConfirmationOpen(false)}
        onConfirm={deleteMedia}
      >
        {i18n.t("campaigns.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      <Dialog
        PaperProps={{ className: "sd-campaign-dialog" }}
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="md"
        scroll="paper"
      >
        <DialogTitle id="form-dialog-title">
          {campaignEditable ? (
            <>
              {campaignId
                ? `${i18n.t("campaigns.dialog.update")}`
                : `${i18n.t("campaigns.dialog.new")}`}
            </>
          ) : (
            <>{`${i18n.t("campaigns.dialog.readonly")}`}</>
          )}
        </DialogTitle>
        <div style={{ display: "none" }}>
          <input
            type="file"
            ref={attachmentFile}
            onChange={e => handleAttachmentFile(e)}
          />
        </div>
        <Formik
          initialValues={campaign}
          enableReinitialize={true}
          validationSchema={CampaignSchema}
          onSubmit={async (values, actions) => {
            // Segura o botao ate o fim: converter um video e submeter a Meta
            // leva tempo, e um segundo clique criaria outra campanha.
            await handleSaveCampaign(values);
            actions.setSubmitting(false);
          }}
        >
          {({ values, errors, touched, isSubmitting, setFieldValue }) => {
            const selectedWhatsapp = whatsapps.find(
              item => item.id === values.whatsappId
            );
            const isOfficial = isOfficialApiConnection(selectedWhatsapp);
            const composed = isOfficial && Boolean(values.composed);
            const submitting = composed && !contentLocked;
            const needsHeaderMedia =
              isOfficial &&
              !composed &&
              ["IMAGE", "VIDEO", "DOCUMENT"].includes(
                officialTemplate?.headerType
              );

            return (
              <Form>
                <DialogContent dividers>
                  <Grid spacing={2} container>
                    <Grid xs={12} md={9} item>
                      <Field
                        as={TextField}
                        label={i18n.t("campaigns.dialog.form.name")}
                        name="name"
                        error={touched.name && Boolean(errors.name)}
                        helperText={touched.name && errors.name}
                        variant="outlined"
                        margin="dense"
                        fullWidth
                        className={classes.textField}
                        disabled={!campaignEditable}
                      />
                    </Grid>
                    {!isOfficial && (
                      <Grid xs={12} md={3} item>
                        <FormControl
                          variant="outlined"
                          margin="dense"
                          fullWidth
                          className={classes.formControl}
                        >
                          <InputLabel id="confirmation-selection-label">
                            {i18n.t("campaigns.dialog.form.confirmation")}
                          </InputLabel>
                          <Field
                            as={Select}
                            label={i18n.t("campaigns.dialog.form.confirmation")}
                            placeholder={i18n.t(
                              "campaigns.dialog.form.confirmation"
                            )}
                            labelId="confirmation-selection-label"
                            id="confirmation"
                            name="confirmation"
                            error={
                              touched.confirmation &&
                              Boolean(errors.confirmation)
                            }
                            disabled={!campaignEditable}
                          >
                            <MenuItem value={false}>Desabilitada</MenuItem>
                            <MenuItem value={true}>Habilitada</MenuItem>
                          </Field>
                        </FormControl>
                      </Grid>
                    )}
                    <Grid xs={12} md={4} item>
                      <FormControl
                        variant="outlined"
                        margin="dense"
                        fullWidth
                        className={classes.formControl}
                      >
                        <InputLabel id="contactList-selection-label">
                          {i18n.t("campaigns.dialog.form.contactList")}
                        </InputLabel>
                        <Field
                          as={Select}
                          label={i18n.t("campaigns.dialog.form.contactList")}
                          placeholder={i18n.t(
                            "campaigns.dialog.form.contactList"
                          )}
                          labelId="contactList-selection-label"
                          id="contactListId"
                          name="contactListId"
                          error={
                            touched.contactListId &&
                            Boolean(errors.contactListId)
                          }
                          disabled={!campaignEditable}
                        >
                          <MenuItem value="">Nenhuma</MenuItem>
                          {contactLists &&
                            contactLists.map(contactList => (
                              <MenuItem
                                key={contactList.id}
                                value={contactList.id}
                              >
                                {contactList.name}
                              </MenuItem>
                            ))}
                        </Field>
                      </FormControl>
                    </Grid>
                    <Grid xs={12} md={4} item>
                      <FormControl
                        variant="outlined"
                        margin="dense"
                        fullWidth
                        className={classes.formControl}
                      >
                        <InputLabel id="whatsapp-selection-label">
                          {i18n.t("campaigns.dialog.form.whatsapp")}
                        </InputLabel>
                        <Field
                          as={Select}
                          label={i18n.t("campaigns.dialog.form.whatsapp")}
                          placeholder={i18n.t("campaigns.dialog.form.whatsapp")}
                          labelId="whatsapp-selection-label"
                          id="whatsappId"
                          name="whatsappId"
                          error={
                            touched.whatsappId && Boolean(errors.whatsappId)
                          }
                          disabled={!campaignEditable || contentLocked}
                        >
                          <MenuItem value="">Nenhuma</MenuItem>
                          {whatsapps &&
                            whatsapps.map(whatsapp => (
                              <MenuItem key={whatsapp.id} value={whatsapp.id}>
                                {whatsapp.name}
                              </MenuItem>
                            ))}
                        </Field>
                      </FormControl>
                    </Grid>
                    <Grid xs={12} md={4} item>
                      <Field
                        as={TextField}
                        label={i18n.t("campaigns.dialog.form.scheduledAt")}
                        name="scheduledAt"
                        error={
                          touched.scheduledAt && Boolean(errors.scheduledAt)
                        }
                        helperText={touched.scheduledAt && errors.scheduledAt}
                        variant="outlined"
                        margin="dense"
                        type="datetime-local"
                        InputLabelProps={{
                          shrink: true
                        }}
                        fullWidth
                        className={classes.textField}
                        disabled={!campaignEditable}
                      />
                    </Grid>
                    {isOfficial && (
                      <>
                        <Grid xs={12} md={6} item>
                          <FormControl
                            variant="outlined"
                            margin="dense"
                            fullWidth
                          >
                            <InputLabel id="campaign-mode-label">
                              {i18n.t("campaigns.approval.mode")}
                            </InputLabel>
                            <Select
                              labelId="campaign-mode-label"
                              id="campaign-mode"
                              label={i18n.t("campaigns.approval.mode")}
                              value={composed ? "write" : "template"}
                              onChange={event =>
                                setFieldValue(
                                  "composed",
                                  event.target.value === "write"
                                )
                              }
                              disabled={Boolean(campaignId || draftId)}
                            >
                              <MenuItem value="write">
                                {i18n.t("campaigns.approval.modes.write")}
                              </MenuItem>
                              <MenuItem value="template">
                                {i18n.t("campaigns.approval.modes.template")}
                              </MenuItem>
                            </Select>
                          </FormControl>
                        </Grid>
                        <Grid xs={12} md={6} item>
                          <FormControl
                            variant="outlined"
                            margin="dense"
                            fullWidth
                          >
                            <InputLabel id="campaign-window-label">
                              {i18n.t("campaigns.approval.window")}
                            </InputLabel>
                            <Select
                              labelId="campaign-window-label"
                              id="campaign-window"
                              label={i18n.t("campaigns.approval.window")}
                              value={values.sendWindowMinutes || "default"}
                              onChange={event =>
                                setFieldValue(
                                  "sendWindowMinutes",
                                  event.target.value === "default"
                                    ? ""
                                    : event.target.value
                                )
                              }
                              disabled={!campaignEditable}
                            >
                              <MenuItem value="default">
                                {i18n.t("campaigns.approval.windowDefault")}
                              </MenuItem>
                              {SEND_WINDOWS.map(minutes => (
                                <MenuItem key={minutes} value={minutes}>
                                  {minutes < 60
                                    ? `${minutes} min`
                                    : `${minutes / 60} h`}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </Grid>
                      </>
                    )}
                    {composed && (
                      <ComposedCampaignFields
                        campaign={campaign}
                        values={values}
                        setFieldValue={setFieldValue}
                        locked={contentLocked || !campaignEditable}
                        attachment={attachment}
                      />
                    )}
                    {isOfficial && !composed && (
                      <OfficialCampaignFields
                        whatsapp={selectedWhatsapp}
                        values={values}
                        setFieldValue={setFieldValue}
                        disabled={!campaignEditable}
                        onTemplateChange={setOfficialTemplate}
                      />
                    )}
                    {!isOfficial && (
                      <Grid xs={12} item>
                        <Tabs
                          value={messageTab}
                          indicatorColor="primary"
                          textColor="primary"
                          onChange={(e, v) => setMessageTab(v)}
                          variant="fullWidth"
                          centered
                        >
                          <Tab label="Msg. 1" index={0} />
                          <Tab label="Msg. 2" index={1} />
                          <Tab label="Msg. 3" index={2} />
                          <Tab label="Msg. 4" index={3} />
                          <Tab label="Msg. 5" index={4} />
                        </Tabs>
                        <Box style={{ paddingTop: 20, border: "none" }}>
                          {messageTab === 0 && (
                            <>
                              {values.confirmation ? (
                                <Grid spacing={2} container>
                                  <Grid xs={12} md={8} item>
                                    <>{renderMessageField("message1")}</>
                                  </Grid>
                                  <Grid xs={12} md={4} item>
                                    <>
                                      {renderConfirmationMessageField(
                                        "confirmationMessage1"
                                      )}
                                    </>
                                  </Grid>
                                </Grid>
                              ) : (
                                <>{renderMessageField("message1")}</>
                              )}
                            </>
                          )}
                          {messageTab === 1 && (
                            <>
                              {values.confirmation ? (
                                <Grid spacing={2} container>
                                  <Grid xs={12} md={8} item>
                                    <>{renderMessageField("message2")}</>
                                  </Grid>
                                  <Grid xs={12} md={4} item>
                                    <>
                                      {renderConfirmationMessageField(
                                        "confirmationMessage2"
                                      )}
                                    </>
                                  </Grid>
                                </Grid>
                              ) : (
                                <>{renderMessageField("message2")}</>
                              )}
                            </>
                          )}
                          {messageTab === 2 && (
                            <>
                              {values.confirmation ? (
                                <Grid spacing={2} container>
                                  <Grid xs={12} md={8} item>
                                    <>{renderMessageField("message3")}</>
                                  </Grid>
                                  <Grid xs={12} md={4} item>
                                    <>
                                      {renderConfirmationMessageField(
                                        "confirmationMessage3"
                                      )}
                                    </>
                                  </Grid>
                                </Grid>
                              ) : (
                                <>{renderMessageField("message3")}</>
                              )}
                            </>
                          )}
                          {messageTab === 3 && (
                            <>
                              {values.confirmation ? (
                                <Grid spacing={2} container>
                                  <Grid xs={12} md={8} item>
                                    <>{renderMessageField("message4")}</>
                                  </Grid>
                                  <Grid xs={12} md={4} item>
                                    <>
                                      {renderConfirmationMessageField(
                                        "confirmationMessage4"
                                      )}
                                    </>
                                  </Grid>
                                </Grid>
                              ) : (
                                <>{renderMessageField("message4")}</>
                              )}
                            </>
                          )}
                          {messageTab === 4 && (
                            <>
                              {values.confirmation ? (
                                <Grid spacing={2} container>
                                  <Grid xs={12} md={8} item>
                                    <>{renderMessageField("message5")}</>
                                  </Grid>
                                  <Grid xs={12} md={4} item>
                                    <>
                                      {renderConfirmationMessageField(
                                        "confirmationMessage5"
                                      )}
                                    </>
                                  </Grid>
                                </Grid>
                              ) : (
                                <>{renderMessageField("message5")}</>
                              )}
                            </>
                          )}
                        </Box>
                      </Grid>
                    )}
                    {(campaign.mediaPath || attachment) && (
                      <Grid xs={12} item>
                        <Button startIcon={<AttachFileIcon />}>
                          {attachment != null
                            ? attachment.name
                            : campaign.mediaName}
                        </Button>
                        {campaignEditable && !contentLocked && (
                          <IconButton
                            onClick={() => setConfirmationOpen(true)}
                            color="secondary"
                          >
                            <DeleteOutlineIcon />
                          </IconButton>
                        )}
                      </Grid>
                    )}
                  </Grid>
                </DialogContent>
                <DialogActions>
                  {campaign.status === "CANCELADA" &&
                    (!campaign.composed ||
                      campaign.approvalStatus === "APPROVED") && (
                      <Button
                        color="primary"
                        onClick={() => restartCampaign()}
                        variant="outlined"
                      >
                        {i18n.t("campaigns.dialog.buttons.restart")}
                      </Button>
                    )}
                  {campaign.status === "EM_ANDAMENTO" && (
                    <Button
                      color="primary"
                      onClick={() => cancelCampaign()}
                      variant="outlined"
                    >
                      {i18n.t("campaigns.dialog.buttons.cancel")}
                    </Button>
                  )}
                  {!attachment &&
                    !campaign.mediaPath &&
                    campaignEditable &&
                    !contentLocked &&
                    (!isOfficial || composed || needsHeaderMedia) && (
                      <Button
                        color="primary"
                        onClick={() => attachmentFile.current.click()}
                        disabled={isSubmitting}
                        variant="outlined"
                      >
                        {i18n.t("campaigns.dialog.buttons.attach")}
                      </Button>
                    )}
                  <Button
                    onClick={handleClose}
                    color="secondary"
                    disabled={isSubmitting}
                    variant="outlined"
                  >
                    {i18n.t("campaigns.dialog.buttons.close")}
                  </Button>
                  {(campaignEditable || campaign.status === "CANCELADA") && (
                    <Button
                      type="submit"
                      color="primary"
                      disabled={isSubmitting}
                      variant="contained"
                      className={classes.btnWrapper}
                    >
                      {submitting
                        ? i18n.t("campaigns.approval.submit")
                        : campaignId
                          ? `${i18n.t("campaigns.dialog.buttons.edit")}`
                          : `${i18n.t("campaigns.dialog.buttons.add")}`}
                      {isSubmitting && (
                        <CircularProgress
                          size={24}
                          className={classes.buttonProgress}
                        />
                      )}
                    </Button>
                  )}
                </DialogActions>
              </Form>
            );
          }}
        </Formik>
      </Dialog>
    </div>
  );
};

export default CampaignModal;
