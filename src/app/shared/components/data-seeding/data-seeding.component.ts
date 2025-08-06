import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataSeedingService } from '../../services/data-seeding.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-data-seeding',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="data-seeding-container">
      <h3>Database Management</h3>
      <div class="button-group">
        <button 
          class="btn btn-primary" 
          (click)="seedData()" 
          [disabled]="isLoading">
          {{ isLoading ? 'Seeding...' : 'Seed Sample Data' }}
        </button>
        <button 
          class="btn btn-danger" 
          (click)="clearData()" 
          [disabled]="isLoading">
          {{ isLoading ? 'Clearing...' : 'Clear All Data' }}
        </button>
      </div>
      <p class="info-text">
        Use "Seed Sample Data" to add 10 sample rental listings for different South African cities.
        Use "Clear All Data" to remove all listings from the database.
      </p>
    </div>
  `,
  styles: [`
    .data-seeding-container {
      padding: 20px;
      border: 1px solid #ddd;
      border-radius: 8px;
      margin: 20px 0;
      background-color: #f9f9f9;
    }

    .button-group {
      display: flex;
      gap: 10px;
      margin: 15px 0;
    }

    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 500;
      transition: background-color 0.3s;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-primary {
      background-color: #007bff;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #0056b3;
    }

    .btn-danger {
      background-color: #dc3545;
      color: white;
    }

    .btn-danger:hover:not(:disabled) {
      background-color: #c82333;
    }

    .info-text {
      font-size: 14px;
      color: #666;
      margin-top: 10px;
    }

    h3 {
      margin-top: 0;
      color: #333;
    }
  `]
})
export class DataSeedingComponent {
  private dataSeedingService = inject(DataSeedingService);
  private toastr = inject(ToastrService);

  isLoading = false;

  async seedData(): Promise<void> {
    this.isLoading = true;
    try {
      await this.dataSeedingService.seedData();
      this.toastr.success('Successfully added 10 sample listings for South African cities!', 'Data Seeded');
    } catch (error) {
      console.error('Error seeding data:', error);
      this.toastr.error('Failed to seed sample data. Please try again.', 'Error');
    } finally {
      this.isLoading = false;
    }
  }

  async clearData(): Promise<void> {
    if (!confirm('Are you sure you want to clear all listings? This action cannot be undone.')) {
      return;
    }

    this.isLoading = true;
    try {
      await this.dataSeedingService.clearSampleData();
      this.toastr.success('All listings have been cleared from the database.', 'Data Cleared');
    } catch (error) {
      console.error('Error clearing data:', error);
      this.toastr.error('Failed to clear data. Please try again.', 'Error');
    } finally {
      this.isLoading = false;
    }
  }
}
