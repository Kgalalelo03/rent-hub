import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataSeedingComponent } from '../../shared/components/data-seeding/data-seeding.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, DataSeedingComponent],
  template: `
    <div class="admin-container">
      <div class="admin-header">
        <h1>Admin Dashboard</h1>
        <p>Manage your Rent Hub application data and settings</p>
      </div>
      
      <div class="admin-content">
        <div class="admin-section">
          <h2>Database Management</h2>
          <app-data-seeding></app-data-seeding>
        </div>
        
        <div class="admin-section">
          <h2>Application Statistics</h2>
          <div class="stats-grid">
            <div class="stat-card">
              <h3>Total Listings</h3>
              <p class="stat-number">{{ totalListings }}</p>
            </div>
            <div class="stat-card">
              <h3>Active Users</h3>
              <p class="stat-number">{{ activeUsers }}</p>
            </div>
            <div class="stat-card">
              <h3>Total Views</h3>
              <p class="stat-number">{{ totalViews }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    .admin-header {
      text-align: center;
      margin-bottom: 40px;
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 10px;
    }

    .admin-header h1 {
      margin: 0 0 10px 0;
      font-size: 2.5rem;
    }

    .admin-header p {
      margin: 0;
      font-size: 1.1rem;
      opacity: 0.9;
    }

    .admin-content {
      display: flex;
      flex-direction: column;
      gap: 30px;
    }

    .admin-section {
      background: white;
      padding: 25px;
      border-radius: 10px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }

    .admin-section h2 {
      margin-top: 0;
      margin-bottom: 20px;
      color: #333;
      border-bottom: 2px solid #667eea;
      padding-bottom: 10px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }

    .stat-card {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      text-align: center;
      border: 1px solid #e9ecef;
    }

    .stat-card h3 {
      margin: 0 0 10px 0;
      color: #666;
      font-size: 0.9rem;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .stat-number {
      margin: 0;
      font-size: 2rem;
      font-weight: bold;
      color: #667eea;
    }

    @media (max-width: 768px) {
      .admin-container {
        padding: 10px;
      }
      
      .admin-header h1 {
        font-size: 2rem;
      }
      
      .stats-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AdminComponent {
  totalListings = 0;
  activeUsers = 0;
  totalViews = 0;

  constructor() {
    // These would typically be loaded from a service
    this.loadStatistics();
  }

  private loadStatistics(): void {
    // Placeholder for loading actual statistics
    // In a real application, you would inject services to get these values
    this.totalListings = 0;
    this.activeUsers = 0;
    this.totalViews = 0;
  }
}
