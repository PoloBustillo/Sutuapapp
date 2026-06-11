import { List, Datagrid, TextField, Edit, SimpleForm, TextInput, SelectInput, NumberField, DateField } from 'react-admin';

const statusChoices = [
  { id: 'draft', name: 'Borrador' },
  { id: 'active', name: 'Activa' },
  { id: 'closed', name: 'Cerrada' },
  { id: 'cancelled', name: 'Cancelada' },
];

export const VotationList = () => (
  <List>
    <Datagrid rowClick="edit">
      <TextField source="id" />
      <TextField source="title" />
      <TextField source="status" />
      <NumberField source="total_votes" />
      <NumberField source="total_eligible" />
      <DateField source="start_date" />
      <DateField source="end_date" />
    </Datagrid>
  </List>
);

export const VotationEdit = () => (
  <Edit>
    <SimpleForm>
      <TextInput source="title" />
      <TextInput source="description" multiline rows={3} />
      <SelectInput source="status" choices={statusChoices} />
      <TextInput source="start_date" />
      <TextInput source="end_date" />
    </SimpleForm>
  </Edit>
);
