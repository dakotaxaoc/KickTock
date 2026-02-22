package com.roxy.kicktock

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.navigation.compose.rememberNavController
import com.roxy.kicktock.data.local.TokenManager
import com.roxy.kicktock.navigation.NavGraph
import com.roxy.kicktock.navigation.Screen
import com.roxy.kicktock.ui.theme.KickTockTheme
import dagger.hilt.android.AndroidEntryPoint
import javax.inject.Inject

@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    @Inject
    lateinit var tokenManager: TokenManager
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val token by tokenManager.token.collectAsState(initial = "checking")
            KickTockTheme {
                when (token) {
                    "checking" -> {
                        // Splash — пока проверяем
                        Box(
                            modifier = Modifier.fillMaxSize(),
                            contentAlignment = Alignment.Center
                        ) {
                            CircularProgressIndicator()
                        }
                    }
                    null -> {
                        // Нет токена — Login
                        val navController = rememberNavController()
                        NavGraph(
                            navController = navController,
                            startDestination = Screen.Login.route
                        )
                    }
                    else -> {
                        // Есть токен — Feed
                        val navController = rememberNavController()
                        NavGraph(
                            navController = navController,
                            startDestination = Screen.Feed.route
                        )
                    }
                }
            }
        }
    }
}