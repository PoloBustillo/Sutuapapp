import { List, Datagrid, TextField, Edit, SimpleForm, TextInput, SelectInput, NumberField, DateField } from 'react-admin';

const statusChoices = [
  { id: 'pending', name: 'Pendiente' },
  { id: 'processing', name: 'Procesando' },
  { id: 'validated', name: 'Validado' },
  { id: 'corrected', name: 'Corregido' },
  { id: 'rejected', name: 'Rechazado' },
];

export const ReceiptList = () => (
  <List>
    <Datagrid rowClick="edit">
      <TextField source="id" />
      <TextField source="folio" />
      <NumberField source="amount" />
      <TextField source="concept" />
      <TextField source="dependency" />
      <TextField source="status" />
      <DateField source="created_at" />
    </Datagrid>
  </List>
);

export const ReceiptEdit = () => (
  <Edit>
    <SimpleForm>
      <TextInput source="folio" />
      <TextInput source="amount" />
      <TextInput source="concept" />
      <TextInput source="dependency" />
      <SelectInput source="status" choices={statusChoices} />
      <TextInput source="other_details" multiline />
    </SimpleForm>
  </Edit>
);
