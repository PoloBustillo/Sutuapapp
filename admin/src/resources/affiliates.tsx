import { List, Datagrid, TextField, Edit, SimpleForm, TextInput, SelectInput, DateField } from 'react-admin';

const statusChoices = [
  { id: 'pendiente', name: 'Pendiente' },
  { id: 'en_revision', name: 'En Revisión' },
  { id: 'observaciones', name: 'Observaciones' },
  { id: 'validado', name: 'Validado' },
  { id: 'aprobado', name: 'Aprobado' },
  { id: 'rechazado', name: 'Rechazado' },
];

export const AffiliateList = () => (
  <List>
    <Datagrid rowClick="edit">
      <TextField source="id" />
      <TextField source="employee_number" />
      <TextField source="first_name" />
      <TextField source="last_name_paterno" />
      <TextField source="dependency" />
      <TextField source="estado_solicitud" />
      <DateField source="created_at" />
    </Datagrid>
  </List>
);

export const AffiliateEdit = () => (
  <Edit>
    <SimpleForm>
      <TextInput source="employee_number" disabled />
      <TextInput source="first_name" />
      <TextInput source="last_name_paterno" />
      <TextInput source="last_name_materno" />
      <TextInput source="dependency" />
      <TextInput source="position" />
      <SelectInput source="estado_solicitud" choices={statusChoices} />
      <TextInput source="observaciones" multiline />
    </SimpleForm>
  </Edit>
);
