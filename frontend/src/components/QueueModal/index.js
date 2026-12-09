import React, { useState, useEffect, useRef } from "react";

import * as Yup from "yup";
import { Formik, Form, Field } from "formik";
import { toast } from "react-toastify";
import { head } from "lodash";

import { makeStyles } from "@material-ui/core/styles";
import { green } from "@material-ui/core/colors";
import Button from "@material-ui/core/Button";
import TextField from "@material-ui/core/TextField";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import CircularProgress from "@material-ui/core/CircularProgress";

import { i18n } from "../../translate/i18n";
import "../../pages/Queues/filas.css";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18nToast } from "../../helpers/i18nToast";
import ColorPicker from "../ColorPicker";
import {
  Grid,
  Checkbox,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Tab,
  Tabs,
  Tooltip,
  Typography
} from "@material-ui/core";
import { AttachFile, Colorize, DeleteOutline } from "@material-ui/icons";
import ChatbotFlow from "../ChatbotFlow";
import SchedulesForm from "../SchedulesForm";
import OpenHoursEditor from "../../components/OpenHoursEditor";
import ConfirmationModal from "../ConfirmationModal";

const useStyles = makeStyles(theme => ({
  root: {
    display: "flex",
    flexWrap: "wrap"
  },
  textField: {
    marginRight: theme.spacing(1),
    flex: 1
  },

  btnWrapper: {
    position: "relative"
  },

  buttonProgress: {
    color: theme.isStardew ? theme.stardew.green : green[500],
    position: "absolute",
    top: "50%",
    left: "50%",
    marginTop: -12,
    marginLeft: -12
  },
  formControl: {
    margin: theme.spacing(1),
    minWidth: 120
  },
  colorAdorment: {
    width: 20,
    height: 20
  }
}));

const QueueSchema = Yup.object().shape({
  name: Yup.string()
    .min(2, "Too Short!")
    .max(50, "Too Long!")
    .required("Required"),
  color: Yup.string().min(3, "Too Short!").max(9, "Too Long!").required(),
  greetingMessage: Yup.string()
});

// Helper to check if value is OpenHours format or empty
const isOpenHoursFormat = schedules => {
  if (!schedules || Object.keys(schedules).length === 0) return true;
  return (
    typeof schedules === "object" &&
    Array.isArray(schedules.weeklyRules) &&
    Array.isArray(schedules.overrides)
  );
};

const initialQueue = {
  name: "",
  color: "",
  greetingMessage: "",
  outOfHoursMessage: ""
};

const QueueModal = ({ open, onClose, queueId }) => {
  const classes = useStyles();

  const [colorPickerModalOpen, setColorPickerModalOpen] = useState(false);
  const [queue, setQueue] = useState(initialQueue);
  const [tab, setTab] = useState(0);
  const [schedulesEnabled, setSchedulesEnabled] = useState(false);
  const greetingRef = useRef();
  const [attachment, setAttachment] = useState(null);
  const attachmentFile = useRef(null);
  const queueEditable = true;
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [deleteQueueOpen, setDeleteQueueOpen] = useState(false);
  const [connections, setConnections] = useState([]);
  const [selectedWhatsappIds, setSelectedWhatsappIds] = useState([]);
  const [connectionsLoaded, setConnectionsLoaded] = useState(false);

  const [schedules, setSchedules] = useState({});

  useEffect(() => {
    api.get(`/settings`).then(({ data }) => {
      if (Array.isArray(data)) {
        const scheduleType = data.find(d => d.key === "scheduleType");
        if (scheduleType) {
          setSchedulesEnabled(scheduleType.value === "queue");
        }
      }
    });
  }, []);

  useEffect(() => {
    let active = true;

    (async () => {
      if (!open) return;
      setConnectionsLoaded(false);
      try {
        const [connectionsResponse, queueResponse] = await Promise.all([
          api.get("/whatsapp"),
          queueId ? api.get(`/queue/${queueId}`) : Promise.resolve(null)
        ]);

        if (!active) return;

        const availableConnections = connectionsResponse.data || [];
        setConnections(availableConnections);
        setConnectionsLoaded(true);

        if (queueResponse) {
          const data = queueResponse.data;
          setQueue(prevState => ({ ...prevState, ...data }));
          setSchedules(data.schedules || {});

          const assignedIds = data.whatsapps?.map(item => item.id) || [];
          setSelectedWhatsappIds(
            assignedIds.length > 0
              ? assignedIds
              : availableConnections.map(item => item.id)
          );
        } else {
          setQueue(initialQueue);
          setSchedules({});
          setSelectedWhatsappIds(availableConnections.map(item => item.id));
        }
      } catch (err) {
        if (active) toastError(err);
      }
    })();

    return () => {
      active = false;
      setQueue(initialQueue);
      setConnections([]);
      setSelectedWhatsappIds([]);
      setConnectionsLoaded(false);
    };
  }, [queueId, open]);

  const handleClose = () => {
    onClose();
    setQueue(initialQueue);
    setConnections([]);
    setSelectedWhatsappIds([]);
    setConnectionsLoaded(false);
    // O diálogo não desmonta entre aberturas: sem isto, abrir "nova fila"
    // depois de editar o chatbot cairia numa aba desabilitada e vazia.
    setTab(0);
  };

  const handleAttachmentFile = e => {
    const file = head(e.target.files);
    if (file) {
      setAttachment(file);
    }
  };

  const deleteMedia = async () => {
    if (attachment) {
      setAttachment(null);
      attachmentFile.current.value = null;
    }

    if (queue.mediaPath) {
      await api.delete(`/queue/${queue.id}/media-upload`);
      setQueue(prev => ({ ...prev, mediaPath: null, mediaName: null }));
      toast.success(i18n.t("queueModal.toasts.deleted"));
    }
  };

  // A exclusao saiu da linha da lista (ReFilas so tem o lapis) e vive aqui,
  // no rodape da janela, como "danger" a esquerda no padrao r-dialog.
  const handleDeleteQueue = async () => {
    try {
      await api.delete(`/queue/${queueId}`);
      i18nToast.success("queues.toasts.deleted");
      handleClose();
    } catch (err) {
      toastError(err);
    }
  };

  const handleSaveQueue = async values => {
    if (
      connectionsLoaded &&
      connections.length > 1 &&
      selectedWhatsappIds.length === 0
    ) {
      toast.warn(i18n.t("queueModal.validation.connectionRequired"));
      return;
    }

    try {
      let savedId = queueId;
      const payload = {
        ...values,
        schedules,
        ...(connectionsLoaded ? { whatsappIds: selectedWhatsappIds } : {})
      };
      delete payload.whatsapps;

      if (queueId) {
        await api.put(`/queue/${queueId}`, payload);
      } else {
        // O id só existe depois do POST: usar "queueId" aqui perdia o anexo
        // silenciosamente ao criar uma fila.
        const { data } = await api.post("/queue", payload);
        savedId = data.id;
      }

      if (attachment != null) {
        const formData = new FormData();
        formData.append("file", attachment);
        await api.post(`/queue/${savedId}/media-upload`, formData);
      }
      toast.success(i18n.t("queueModal.toasts.saved"));
      handleClose();
    } catch (err) {
      toastError(err);
    }
  };

  const handleSaveSchedules = async values => {
    toast.success("Clique em salvar para registar as alterações");
    setSchedules(values);
    setTab(0);
  };

  return (
    <div className={classes.root}>
      <ConfirmationModal
        title={i18n.t("queueModal.confirmationModal.deleteTitle")}
        open={confirmationOpen}
        onClose={() => setConfirmationOpen(false)}
        onConfirm={deleteMedia}
      >
        {i18n.t("queueModal.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      <ConfirmationModal
        title={`${i18n.t("queues.confirmationModal.deleteTitle")} ${
          queue.name || ""
        }?`}
        open={deleteQueueOpen}
        onClose={() => setDeleteQueueOpen(false)}
        onConfirm={handleDeleteQueue}
      >
        {i18n.t("queues.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      <Dialog
        className="ew-filas-dialog"
        maxWidth="md"
        fullWidth={true}
        open={open}
        onClose={handleClose}
        scroll="paper"
      >
        <DialogTitle disableTypography className="ew-filas-head">
          <h2>
            {queueId
              ? i18n.t("rebrand.filas.editar")
              : i18n.t("rebrand.filas.nova")}
          </h2>
          <p>{i18n.t("rebrand.filas.modal.lead")}</p>
          <div style={{ display: "none" }}>
            <input
              type="file"
              ref={attachmentFile}
              onChange={e => handleAttachmentFile(e)}
            />
          </div>
        </DialogTitle>
        <Tabs
          value={tab}
          indicatorColor="primary"
          textColor="primary"
          onChange={(_, v) => setTab(v)}
          aria-label={i18n.t("queueModal.tabs.label")}
        >
          <Tab label={i18n.t("queueModal.tabs.data")} />
          <Tab
            label={i18n.t("queueModal.tabs.chatbot")}
            disabled={!queueId}
            title={queueId ? undefined : i18n.t("queueModal.tabs.chatbotHint")}
          />
          {schedulesEnabled && (
            <Tab label={i18n.t("queueModal.tabs.schedules")} />
          )}
        </Tabs>
        {tab === 0 && (
          <Paper>
            <Formik
              initialValues={queue}
              enableReinitialize={true}
              validationSchema={QueueSchema}
              onSubmit={async (values, actions) => {
                await handleSaveQueue(values);
                actions.setSubmitting(false);
              }}
            >
              {({ touched, errors, isSubmitting, values }) => (
                <Form>
                  <DialogContent dividers>
                    <Field
                      as={TextField}
                      label={i18n.t("queueModal.form.name")}
                      autoFocus
                      name="name"
                      error={touched.name && Boolean(errors.name)}
                      helperText={touched.name && errors.name}
                      variant="outlined"
                      margin="dense"
                      className={classes.textField}
                    />
                    <Field
                      as={TextField}
                      label={i18n.t("queueModal.form.color")}
                      name="color"
                      id="color"
                      onFocus={() => {
                        setColorPickerModalOpen(true);
                        greetingRef.current.focus();
                      }}
                      error={touched.color && Boolean(errors.color)}
                      helperText={touched.color && errors.color}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <div
                              style={{ backgroundColor: values.color }}
                              className={classes.colorAdorment}
                            ></div>
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <IconButton
                            size="small"
                            color="default"
                            onClick={() => setColorPickerModalOpen(true)}
                          >
                            <Colorize />
                          </IconButton>
                        )
                      }}
                      variant="outlined"
                      margin="dense"
                      className={classes.textField}
                    />
                    <ColorPicker
                      open={colorPickerModalOpen}
                      currentColor={values.color}
                      handleClose={() => setColorPickerModalOpen(false)}
                      onChange={color => {
                        values.color = color;
                        setQueue(() => {
                          return { ...values, color };
                        });
                      }}
                    />
                    <div style={{ marginTop: 5 }}>
                      <Field
                        as={TextField}
                        label={i18n.t("queueModal.form.greetingMessage")}
                        type="greetingMessage"
                        multiline
                        inputRef={greetingRef}
                        rows={5}
                        fullWidth
                        name="greetingMessage"
                        spellCheck={true}
                        error={
                          touched.greetingMessage &&
                          Boolean(errors.greetingMessage)
                        }
                        helperText={
                          touched.greetingMessage && errors.greetingMessage
                        }
                        variant="outlined"
                        margin="dense"
                      />
                      {schedulesEnabled && (
                        <Field
                          as={TextField}
                          InputLabelProps={{ shrink: true }}
                          label={i18n.t("queueModal.form.outOfHoursMessage")}
                          type="outOfHoursMessage"
                          multiline
                          rows={5}
                          fullWidth
                          name="outOfHoursMessage"
                          spellCheck={true}
                          error={
                            touched.outOfHoursMessage &&
                            Boolean(errors.outOfHoursMessage)
                          }
                          helperText={
                            touched.outOfHoursMessage &&
                            errors.outOfHoursMessage
                          }
                          variant="outlined"
                          margin="dense"
                        />
                      )}
                    </div>
                    {connections.length > 1 && (
                      <FormControl variant="outlined" margin="dense" fullWidth>
                        <InputLabel>
                          {i18n.t("queueModal.form.connections")}
                        </InputLabel>
                        <Select
                          multiple
                          value={selectedWhatsappIds}
                          onChange={event =>
                            setSelectedWhatsappIds(event.target.value)
                          }
                          label={i18n.t("queueModal.form.connections")}
                          renderValue={selected =>
                            connections
                              .filter(connection =>
                                selected.includes(connection.id)
                              )
                              .map(connection => connection.name)
                              .join(", ")
                          }
                        >
                          {connections.map(connection => (
                            <MenuItem key={connection.id} value={connection.id}>
                              <Checkbox
                                checked={selectedWhatsappIds.includes(
                                  connection.id
                                )}
                              />
                              <ListItemText primary={connection.name} />
                            </MenuItem>
                          ))}
                        </Select>
                        <Typography variant="caption" color="textSecondary">
                          {i18n.t("queueModal.form.connectionsHelp")}
                        </Typography>
                      </FormControl>
                    )}
                    <div className="ew-filas-ia">
                      <span>
                        <b>{i18n.t("rebrand.filas.modal.ia.titulo")}</b>
                        <small>{i18n.t("rebrand.filas.modal.ia.texto")}</small>
                      </span>
                      <Tooltip title={i18n.t("rebrand.filas.modal.ia.motivo")}>
                        <span>
                          <button
                            type="button"
                            className="r-sw ew-filas-sw"
                            role="switch"
                            aria-checked="false"
                            aria-label={i18n.t("rebrand.filas.modal.ia.titulo")}
                            disabled
                          />
                        </span>
                      </Tooltip>
                    </div>
                    {(queue.mediaPath || attachment) && (
                      <Grid xs={12} item>
                        <Button startIcon={<AttachFile />}>
                          {attachment != null
                            ? attachment.name
                            : queue.mediaName}
                        </Button>
                        {queueEditable && (
                          <IconButton
                            onClick={() => setConfirmationOpen(true)}
                            color="secondary"
                          >
                            <DeleteOutline />
                          </IconButton>
                        )}
                      </Grid>
                    )}
                  </DialogContent>
                  <DialogActions className="ew-filas-foot">
                    {queueId && (
                      <button
                        type="button"
                        className="r-btn ghost danger ew-filas-excluir"
                        onClick={() => setDeleteQueueOpen(true)}
                        disabled={isSubmitting}
                      >
                        {i18n.t("rebrand.filas.modal.excluir")}
                      </button>
                    )}
                    {!attachment && !queue.mediaPath && queueEditable && (
                      <button
                        type="button"
                        className="r-btn ghost"
                        onClick={() => attachmentFile.current.click()}
                        disabled={isSubmitting}
                      >
                        <AttachFile fontSize="small" aria-hidden="true" />
                        {i18n.t("queueModal.buttons.attach")}
                      </button>
                    )}
                    <button
                      type="button"
                      className="r-btn ghost"
                      onClick={handleClose}
                      disabled={isSubmitting}
                    >
                      {i18n.t("queueModal.buttons.cancel")}
                    </button>
                    <button
                      type="submit"
                      className={`r-btn pri ${classes.btnWrapper}`}
                      disabled={isSubmitting}
                    >
                      {queueId
                        ? i18n.t("rebrand.filas.modal.salvar")
                        : i18n.t("rebrand.filas.modal.criar")}
                      {isSubmitting && (
                        <CircularProgress
                          size={24}
                          className={classes.buttonProgress}
                        />
                      )}
                    </button>
                  </DialogActions>
                </Form>
              )}
            </Formik>
          </Paper>
        )}
        {tab === 1 && (
          <Paper style={{ padding: 20 }}>
            <ChatbotFlow
              onOpen={handleClose}
              queueId={queueId}
              greetingMessage={queue.greetingMessage}
            />
          </Paper>
        )}
        {tab === 2 && (
          <Paper style={{ padding: 20 }}>
            {isOpenHoursFormat(schedules) ? (
              <>
                <OpenHoursEditor value={schedules} onChange={setSchedules} />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginTop: 16
                  }}
                >
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={() => handleSaveSchedules(schedules)}
                  >
                    {i18n.t("common.save")}
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Grid spacing={4} container>
                  <Grid item xs={12}>
                    <div>
                      <Button
                        variant="contained"
                        color="secondary"
                        onClick={() => setSchedules({})}
                      >
                        ⚠️ {i18n.t("settings.schedules.updateToNewFormat")}
                      </Button>
                    </div>
                  </Grid>
                </Grid>
                <SchedulesForm
                  loading={false}
                  onSubmit={handleSaveSchedules}
                  initialValues={schedules}
                  labelSaveButton="Adicionar"
                />
              </>
            )}
          </Paper>
        )}
      </Dialog>
    </div>
  );
};

export default QueueModal;
