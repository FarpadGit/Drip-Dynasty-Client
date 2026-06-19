import { Component, ViewChild } from '@angular/core';
import { OrderService } from '../../../services/order.service';
import {
  TableComponent,
  tableOptionType,
  tableRowType,
} from '../../UI/table/table.component';
import { HeaderDirective } from '../../../directives/UI/header.directive';
import { formatCurrency } from '../../../utils/formatters';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [HeaderDirective, TableComponent],
  templateUrl: './orders.component.html',
})
export class OrdersComponent {
  @ViewChild('table') table!: TableComponent;
  constructor(private orderService: OrderService) {
    this.orderService.fetchOrders();
  }

  get isLoading() {
    return this.orderService.getOrders().isLoading;
  }

  get hasError() {
    return this.orderService.getOrders().hasError;
  }

  get headers() {
    return ['ID', 'Product', 'Customer', 'Price Paid', 'Variants'];
  }

  get orderTableCells() {
    return this.orderService.getOrders().value?.map((order) => ({
      id: order.id,
      cells: [
        order.id,
        order.productName,
        order.customerEmail,
        formatCurrency(order.pricePaid),
        order.variants?.map((v) => `${v.name}: ${v.value}`).join(', '),
      ],
      options: [
        {
          id: 'delete',
          label: 'delete',
          styles: 'text-destructive',
        },
      ],
    })) as tableRowType[];
  }

  handleSelectedOption({
    itemId: orderId,
    option,
  }: {
    itemId: string;
    option: tableOptionType;
  }) {
    if (option.id === 'delete') {
      this.table.actionResponse.set('ok');
      this.orderService.deleteOrder(orderId);
    }
  }
}
