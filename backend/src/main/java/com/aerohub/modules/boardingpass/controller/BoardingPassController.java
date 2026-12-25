package com.aerohub.modules.boardingpass.controller;

import com.aerohub.common.ApiResponse;
import com.aerohub.modules.boardingpass.dto.BoardingPassDto;
import com.aerohub.modules.boardingpass.service.BoardingPassService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/boarding-pass")
public class BoardingPassController {

    private final BoardingPassService boardingPassService;

    public BoardingPassController(BoardingPassService boardingPassService) {
        this.boardingPassService = boardingPassService;
    }

    @GetMapping("/{pnr}")
    public ApiResponse<BoardingPassDto> getPass(@PathVariable String pnr) {
        return ApiResponse.ok(boardingPassService.getBoardingPass(pnr));
    }
}
