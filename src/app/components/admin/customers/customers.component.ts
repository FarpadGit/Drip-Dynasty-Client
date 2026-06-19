import { Component, ViewChild } from '@angular/core';
import { CustomerService } from '../../../services/customer.service';
import {
  TableComponent,
  tableOptionType,
  tableRowType,
} from '../../UI/table/table.component';
import { HeaderDirective } from '../../../directives/UI/header.directive';
import { formatCurrency } from '../../../utils/formatters';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [HeaderDirective, TableComponent],
  templateUrl: './customers.component.html',
})
export class CustomersComponent {
  @ViewChild('table') table!: TableComponent;

  constructor(private customerService: CustomerService) {
    this.customerService.fetchCustomers();
  }

  get isLoading() {
    return this.customerService.getCustomers().isLoading;
  }

  get hasError() {
    return this.customerService.getCustomers().hasError;
  }

  get headers() {
    return [{ label: 'Email', width: 20 }, 'Orders', 'Value'];
  }

  get userTableCells() {
    return this.customerService.getCustomers().value?.map((customer) => ({
      id: customer.id,
      cells: [
        customer.email,
        customer.orders?.length,
        formatCurrency(customer.totalOrderValue || 0),
      ],
      options: [
        {
          id: 'delete',
          label: 'delete',
          styles: 'text-destructive',
          dialog:
            'Deleting this customer will also delete all of their existing orders too. Proceed?',
        },
      ],
    })) as tableRowType[];
  }

  handleSelectedOption({
    itemId: customerId,
    option,
  }: {
    itemId: string;
    option: tableOptionType;
  }) {
    if (option.id === 'delete') {
      this.table.actionResponse.set('ok');
      this.customerService.deleteCustomer(customerId);
    }
  }
}
