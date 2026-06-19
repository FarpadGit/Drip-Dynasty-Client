import { Component, effect } from '@angular/core';
import { APIService } from '../../../services/API/api.service';
import { ProductService } from '../../../services/product.service';
import { CustomerService } from '../../../services/customer.service';
import { OrderService } from '../../../services/order.service';
import { CardComponent } from './card.component';
import { ConfirmModalComponent } from './confirm-modal.component';
import { ButtonDirective } from '../../../directives/UI/button.directive';
import { formatCurrency, formatNumber } from '../../../utils/formatters';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CardComponent, ConfirmModalComponent, ButtonDirective],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  totalSales: number = 0;
  avarageSalesValue: number = 0;
  activeProducts: number = 0;
  get inactiveProducts() {
    return (
      (this.productService.getProducts().value || []).length -
      this.activeProducts
    );
  }

  isConfirmModalOpen = false;
  openConfirmModal() {
    this.isConfirmModalOpen = true;
  }
  closeConfirmModal(response: boolean) {
    this.isConfirmModalOpen = false;
    if (response) this.resetDB();
  }

  constructor(
    private productService: ProductService,
    private customerService: CustomerService,
    private orderService: OrderService,
    private APIService: APIService,
  ) {
    this.productService.fetchProducts('all');
    this.customerService.fetchCustomers();
    this.orderService.fetchOrders();

    effect(() => {
      const products = this.productService.getProducts().value;
      if (products != null) this.countActiveProducts(products);
    });
    effect(() => {
      const sales = this.orderService.getOrders().value;
      const customers = this.customerService.getCustomers().value;
      if (sales != null) this.calculateSales(sales, customers?.length || 1);
    });
  }

  private calculateSales(sales: orderType[], customerCount: number) {
    if (!sales || sales.length === 0) {
      this.totalSales = 0;
      return;
    }
    this.totalSales = sales
      .map((s) => s.pricePaid)
      .reduce((sum, s) => (sum += s));
    this.avarageSalesValue = this.totalSales / customerCount;
  }

  private countActiveProducts(products: productType[]) {
    if (!products || products.length === 0) {
      this.activeProducts = 0;
      return;
    }
    this.activeProducts = (
      products.map((p) => (p.isActive ? 1 : 0)) as number[]
    ).reduce((sum, p) => (sum += p));
  }

  get numberOfSales() {
    const sales = this.orderService.getOrders();
    if (sales.isLoading) return 'fetching';
    return formatNumber(sales.value?.length || 0);
  }

  get salesAmount() {
    const sales = this.orderService.getOrders();
    if (sales.isLoading) return 'Retrieving data...';
    return formatCurrency(this.totalSales);
  }

  get averageValuePerCustomer() {
    const customers = this.customerService.getCustomers();
    if (customers.isLoading) return 'fetching';
    if (!customers.value || customers.value?.length === 0)
      return formatCurrency(0);
    return formatCurrency(this.avarageSalesValue);
  }

  get customerCount() {
    const customers = this.customerService.getCustomers();
    if (customers.isLoading) return 'Retrieving data...';
    return formatNumber(customers.value?.length || 0);
  }

  get inactiveCount() {
    const products = this.productService.getProducts();
    if (products.isLoading) return 'fetching';
    return formatNumber(this.inactiveProducts);
  }

  get activeCount() {
    const products = this.productService.getProducts();
    if (products.isLoading) return 'Retrieving data...';
    return formatNumber(this.activeProducts);
  }

  private async resetDB() {
    await this.APIService.resetDB();
    await this.productService.fetchProducts('all');
  }
}
