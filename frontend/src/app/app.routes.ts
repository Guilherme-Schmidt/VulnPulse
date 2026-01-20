import { Routes } from '@angular/router';
import { HomePageComponent } from './pages/home-page.component';
import { FeedPageComponent } from './pages/feed-page.component';
import { VulnDetailPageComponent } from './pages/vuln-detail-page.component';
import { LoginPageComponent } from './pages/login-page.component';
import { RegisterPageComponent } from './pages/register-page.component';
import { WatchlistPageComponent } from './pages/watchlist-page.component';
import { NewsletterPageComponent } from './pages/newsletter-page.component';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', component: HomePageComponent },
  { path: 'feed', component: FeedPageComponent },
  { path: 'vuln/:canonicalId', component: VulnDetailPageComponent },
  { path: 'login', component: LoginPageComponent },
  { path: 'register', component: RegisterPageComponent },
  { path: 'watchlist', component: WatchlistPageComponent, canActivate: [authGuard] },
  { path: 'newsletter', component: NewsletterPageComponent }
];
