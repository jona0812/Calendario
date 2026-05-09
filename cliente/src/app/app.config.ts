import { ApplicationConfig } from '@angular/core';
import { RouterModule } from '@angular/router';
import { importProvidersFrom } from "@angular/core";
import { HttpClientModule } from "@angular/common/http";
import { provideAnimations } from "@angular/platform-browser/animations";
import { routes } from './app.routes';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

export const appConfig: ApplicationConfig = { 
  providers: [importProvidersFrom(HttpClientModule, RouterModule.forRoot(routes)), provideAnimations(), provideAnimationsAsync(), provideAnimationsAsync()]
};
