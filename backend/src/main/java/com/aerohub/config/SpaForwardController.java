package com.aerohub.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Forwards React Router client-side routes to index.html when the frontend bundle
 * is served directly from Spring Boot's classpath:/static/ directory.
 */
@Controller
public class SpaForwardController {

    @GetMapping(value = {
            "/{path:^(?!api|ws|swagger-ui|v3|assets|images|videos)[^\\.]*$}",
            "/{path:^(?!api|ws|swagger-ui|v3|assets|images|videos)[^\\.]*$}/**"
    })
    public String forwardToSpa() {
        return "forward:/index.html";
    }
}
