import React, { useEffect, useRef, useState } from "react";

import {
  Box,
  Button,
  Checkbox,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  MenuItem,
  TextField,
  Typography
} from "@material-ui/core";
import { Alert, Autocomplete } from "@material-ui/lab";

import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { isSelected, toFilters, toggleAll, toggleContact } from "./filters";

const DEBOUNCE_MS = 400;
const t = (key, options) => i18n.t(`contactLists.filters.${key}`, options);

const MultiSelect = ({ label, options, value, onChange, getLabel }) => (
  <Autocomplete
    multiple
    size="small"
    options={options}
    value={value}
    onChange={(_event, selected) => onChange(selected)}
    getOptionLabel={getLabel}
    disableCloseOnSelect
    noOptionsText={t("noOptions")}
    renderInput={params => (
      <TextField {...params} label={label} variant="outlined" margin="dense" />
    )}
  />
);

const Choice = ({ id, label, value, options, onChange }) => (
  <TextField
    id={id}
    select
    fullWidth
    label={label}
    value={value || "any"}
    onChange={event =>
      onChange(event.target.value === "any" ? null : event.target.value)
    }
    variant="outlined"
    margin="dense"
  >
    <MenuItem value="any">{t("any")}</MenuItem>
    {options.map(([key, text]) => (
      <MenuItem key={key} value={key}>
        {text}
      </MenuItem>
    ))}
  </TextField>
);

const ContactPicker = ({
  rules,
  onRulesChange,
  selection,
  onSelectionChange
}) => {
  const [options, setOptions] = useState(null);
  const [search, setSearch] = useState("");
  const [result, setResult] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [loading, setLoading] = useState(false);
  // Desmarcados no momento da busca: a tela so soma ou subtrai a partir daqui,
  // sem consultar o servidor a cada clique.
  const [excludedAtFetch, setExcludedAtFetch] = useState(0);
  const request = useRef(0);
  const current = useRef(selection);
  current.current = selection;

  useEffect(() => {
    let active = true;
    api
      .get("/contact-lists/filter-options")
      .then(({ data }) => active && setOptions(data))
      .catch(err => active && toastError(err));
    return () => {
      active = false;
    };
  }, []);

  const fetchPage = async page => {
    request.current += 1;
    const id = request.current;
    const sent = current.current;
    setLoading(true);
    try {
      const { data } = await api.post("/contact-lists/preview", {
        filters: toFilters(rules, { ...sent, picked: null }),
        search,
        pageNumber: page
      });
      if (id !== request.current) return;
      setPageNumber(page);
      setExcludedAtFetch(sent.excluded.length);
      setResult(previous => ({
        ...data,
        rows: page === 1 ? data.rows : [...previous.rows, ...data.rows]
      }));
    } catch (err) {
      if (id === request.current) toastError(err);
    } finally {
      if (id === request.current) setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => fetchPage(1), DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      request.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rules, search]);

  const patch = values => onRulesChange({ ...rules, ...values });
  const tags = options?.tags || [];
  const tagsById = ids => tags.filter(tag => ids.includes(tag.id));

  const total = result?.total || 0;
  const excluded = result
    ? result.excluded + selection.excluded.length - excludedAtFetch
    : 0;
  const selected = selection.picked
    ? selection.picked.length
    : Math.max(total - excluded, 0);
  const allSelected = !selection.picked && selection.excluded.length === 0;

  return (
    <>
      <Grid container spacing={1}>
        <Grid item xs={12} md={6}>
          <MultiSelect
            label={t("withTags")}
            options={tags}
            value={tagsById(rules.tagIds)}
            getLabel={tag => tag.name}
            onChange={value => patch({ tagIds: value.map(tag => tag.id) })}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <MultiSelect
            label={t("withoutTags")}
            options={tags}
            value={tagsById(rules.excludeTagIds)}
            getLabel={tag => tag.name}
            onChange={value =>
              patch({ excludeTagIds: value.map(tag => tag.id) })
            }
          />
        </Grid>
        {options?.plate && (
          <Grid item xs={12} md={6}>
            <Choice
              id="contact-list-plate"
              label={t("plate")}
              value={rules.plate}
              onChange={plate => patch({ plate })}
              options={[
                ["with", t("plateWith")],
                ["without", t("plateWithout")]
              ]}
            />
          </Grid>
        )}
        {options?.debt && (
          <Grid item xs={12} md={6}>
            <Choice
              id="contact-list-debt"
              label={t("debt")}
              value={rules.debt}
              onChange={debt => patch({ debt })}
              options={[
                ["overdue", t("debtOverdue")],
                ["clear", t("debtClear")]
              ]}
            />
          </Grid>
        )}
        {options?.memberStatuses?.length > 0 && (
          <Grid item xs={12}>
            <MultiSelect
              label={t("memberStatus")}
              options={options.memberStatuses}
              value={rules.memberStatuses}
              getLabel={status => status}
              onChange={memberStatuses => patch({ memberStatuses })}
            />
          </Grid>
        )}
      </Grid>

      <Box display="flex" alignItems="center" mt={1}>
        <Checkbox
          color="primary"
          checked={allSelected}
          indeterminate={!allSelected && selected > 0}
          onChange={() => onSelectionChange(toggleAll(selection))}
          inputProps={{ "aria-label": t("selectAll") }}
        />
        <Box flex={1}>
          <Typography variant="subtitle2" data-testid="contact-list-count">
            {result ? t("selected", { selected, total }) : t("loading")}
          </Typography>
        </Box>
        <TextField
          size="small"
          type="search"
          variant="outlined"
          placeholder={t("search")}
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
      </Box>

      {selection.picked && (
        <Alert severity="info" style={{ marginTop: 8 }}>
          {t("pickedHint")}
        </Alert>
      )}

      <Box
        mt={1}
        border={1}
        borderColor="divider"
        borderRadius={8}
        maxHeight={280}
        style={{ overflowY: "auto", opacity: loading ? 0.6 : 1 }}
      >
        <List dense disablePadding>
          {(result?.rows || []).map(contact => (
            <ListItem
              key={contact.id}
              button
              onClick={() =>
                onSelectionChange(toggleContact(selection, contact.id))
              }
            >
              <ListItemIcon style={{ minWidth: 40 }}>
                <Checkbox
                  edge="start"
                  color="primary"
                  checked={isSelected(selection, contact.id)}
                  tabIndex={-1}
                  disableRipple
                  inputProps={{ "aria-label": contact.name }}
                />
              </ListItemIcon>
              <ListItemText primary={contact.name} secondary={contact.number} />
            </ListItem>
          ))}
          {result && result.rows.length === 0 && (
            <ListItem>
              <ListItemText primary={t("empty")} />
            </ListItem>
          )}
        </List>
        {result?.hasMore && (
          <Button
            fullWidth
            disabled={loading}
            onClick={() => fetchPage(pageNumber + 1)}
          >
            {t("loadMore")}
          </Button>
        )}
      </Box>
      <Typography variant="caption" color="textSecondary" component="div">
        {t("leftOut")}
      </Typography>
    </>
  );
};

export default ContactPicker;
